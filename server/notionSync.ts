import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const SWE_PAGE_ID = '1b3d42eb-ae68-80ea-9732-e81a87b5075b';
const NOTION_VERSION = '2022-06-28';

interface NotionBlock {
  id: string;
  type: string;
  has_children?: boolean;
  to_do?: {
    checked: boolean;
    rich_text: { plain_text: string }[];
  };
}

function readToken(rootDir: string): string | null {
  if (process.env.NOTION_TOKEN?.trim()) return process.env.NOTION_TOKEN.trim();
  const envPath = path.join(rootDir, '.env.local');
  if (!fs.existsSync(envPath)) return null;
  const content = fs.readFileSync(envPath, 'utf8');
  const match = content.match(/^NOTION_TOKEN\s*=\s*(.+)$/m);
  return match ? match[1].trim().replace(/^["']|["']$/g, '') : null;
}

function saveToken(rootDir: string, token: string): void {
  const envPath = path.join(rootDir, '.env.local');
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  if (/^NOTION_TOKEN\s*=/m.test(content)) {
    content = content.replace(/^NOTION_TOKEN\s*=.*$/m, `NOTION_TOKEN=${token}`);
  } else {
    content = `${content.trimEnd()}\nNOTION_TOKEN=${token}\n`.trimStart();
  }
  fs.writeFileSync(envPath, content, 'utf8');
}

async function notionFetch(token: string, urlPath: string, init?: RequestInit) {
  const res = await fetch(`https://api.notion.com/v1${urlPath}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Notion API error (${res.status})`);
  }
  return data;
}

async function collectTodoBlocks(token: string, blockId: string): Promise<NotionBlock[]> {
  const todos: NotionBlock[] = [];
  let cursor: string | undefined;

  do {
    const qs = cursor ? `?page_size=100&start_cursor=${encodeURIComponent(cursor)}` : '?page_size=100';
    const res = await notionFetch(token, `/blocks/${blockId}/children${qs}`);
    const results: NotionBlock[] = res.results ?? [];

    for (const block of results) {
      if (block.type === 'to_do' && block.to_do) {
        todos.push(block);
      }
      // Recurse into columns, toggles, callouts (skip child_page/child_database)
      if (
        block.has_children &&
        block.type !== 'child_page' &&
        block.type !== 'child_database'
      ) {
        const nested = await collectTodoBlocks(token, block.id);
        todos.push(...nested);
      }
    }
    cursor = res.has_more ? res.next_cursor : undefined;
  } while (cursor);

  return todos;
}

function matchItemId(plainText: string): string | null {
  const lcMatch = plainText.match(/#(\d+)/);
  return lcMatch ? `lc-${lcMatch[1]}` : null;
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function isAllowedLocalOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

export function notionSyncPlugin(): Plugin {
  let rootDir = process.cwd();
  let cachedBlockMap: Record<string, string> = {};

  async function pullAll(token: string) {
    const sweTodos = await collectTodoBlocks(token, SWE_PAGE_ID);

    const done: Record<string, boolean> = {};
    const blockMap: Record<string, string> = {};

    for (const block of sweTodos) {
      const text = (block.to_do?.rich_text ?? []).map((t) => t.plain_text).join('');
      const itemId = matchItemId(text);
      if (itemId) {
        done[itemId] = Boolean(block.to_do?.checked);
        blockMap[itemId] = block.id;
      }
    }
    cachedBlockMap = blockMap;
    return { done, matchedCount: Object.keys(blockMap).length, warnings: [] };
  }

  return {
    name: 'cslearner-notion-sync',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/notion/')) return next();

        try {
          if (req.method === 'POST') {
            if (!isAllowedLocalOrigin(req)) {
              return sendJson(res, 403, { error: 'Forbidden cross-origin request.' });
            }
            const ct = String(req.headers['content-type'] ?? '');
            if (!ct.includes('application/json')) {
              return sendJson(res, 415, { error: 'Expected application/json content type.' });
            }
          }

          if (req.method === 'GET' && req.url === '/api/notion/status') {
            const token = readToken(rootDir);
            return sendJson(res, 200, { connected: Boolean(token) });
          }

          if (req.method === 'POST' && req.url === '/api/notion/connect') {
            const body = await readJsonBody(req);
            const token = String(body.token ?? '').trim();
            if (!token || (!token.startsWith('ntn_') && !token.startsWith('secret_'))) {
              return sendJson(res, 400, {
                error: 'Token should start with "ntn_" or "secret_".',
              });
            }
            const result = await pullAll(token);
            saveToken(rootDir, token);
            return sendJson(res, 200, { connected: true, ...result });
          }

          if (req.method === 'GET' && req.url === '/api/notion/pull') {
            const token = readToken(rootDir);
            if (!token) return sendJson(res, 401, { error: 'NOTION_TOKEN not configured.' });
            const result = await pullAll(token);
            return sendJson(res, 200, result);
          }

          if (req.method === 'POST' && req.url === '/api/notion/toggle') {
            const token = readToken(rootDir);
            if (!token) return sendJson(res, 401, { error: 'NOTION_TOKEN not configured.' });
            const body = await readJsonBody(req);
            const itemId = String(body.itemId ?? '');
            const checked = Boolean(body.checked);

            let blockId = cachedBlockMap[itemId];
            if (!blockId) {
              await pullAll(token);
              blockId = cachedBlockMap[itemId];
            }
            if (!blockId) {
              return sendJson(res, 404, {
                error: `Could not find matching Notion checkbox for "${itemId}". Make sure the page is shared with your Notion integration.`,
              });
            }

            await notionFetch(token, `/blocks/${blockId}`, {
              method: 'PATCH',
              body: JSON.stringify({ to_do: { checked } }),
            });
            return sendJson(res, 200, { ok: true, itemId, checked });
          }

          return next();
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Notion sync failed';
          return sendJson(res, 500, { error: message });
        }
      });
    },
  };
}
