import { AlgorithmModule, AlgorithmStep, GraphNode, ItemState } from '../core/types';

export const lruCacheAlgo: AlgorithmModule = {
  id: 'lru-cache',
  name: 'LRU Cache (HashMap + DLL)',
  category: 'systems-cache',
  visualizerType: 'linear',
  summary: 'Achieves O(1) `get` and `put` by pairing a Python dict (`key → Node`) with a Doubly Linked List ordered from MRU (left) to LRU (right).',
  inputPlaceholder: '2 | put A=1, put B=2, get A, put C=3, get B',
  inputHelp: 'Format: capacity | ops (put K=V, get K)',
  presets: [
    { label: 'Classic LC 146 (cap=2)', input: '2 | put A=1, put B=2, get A, put C=3, get B' },
    { label: 'Cap 3 Promotion', input: '3 | put A=1, put B=2, put C=3, get A, put D=4' },
  ],
  pseudocode: [
    '# Python: OrderedDict or dict + Doubly Linked List',
    'def get(k):',
    '    if k not in cache: return -1',
    '    move_to_front(cache[k]); return cache[k].val',
    'def put(k, v):',
    '    upsert & move_to_front(k)',
    '    if len(cache) > cap: evict_tail()  # LRU!',
  ],
  complexity: {
    timeBest: 'O(1) get/put',
    timeAverage: 'O(1) get/put',
    timeWorst: 'O(1) get/put',
    space: 'O(capacity)',
    explanation: 'HashMap gives O(1) lookup to the DLL node; DLL gives O(1) unlink + move-to-front + tail eviction.',
  },
  interviewPrep: {
    pattern: 'HashMap + Doubly Linked List (O(1) Eviction)',
    gotcha: 'Use dummy `head` and `tail` sentinel nodes in the DLL to eliminate ALL null-pointer edge cases! In Python, mention `OrderedDict.move_to_end()`, then be ready to code the raw DLL.',
    classicProblems: ['LRU Cache (LC 146)', 'Design Browser History'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: capacity | put A=1, get A, ...' };
    const cap = Number(parts[0].trim());
    if (!Number.isInteger(cap) || cap < 1 || cap > 5) return { steps: [], error: 'Capacity must be 1..5.' };
    const ops = parts[1].split(',').map((s) => s.trim()).filter(Boolean);

    const order: { k: string; v: string }[] = []; // index 0 = MRU, last = LRU
    const steps: AlgorithmStep[] = [];

    const render = (hlKey?: string, state: ItemState = 'active', note?: string) => ({
      kind: 'linear' as const,
      structure: 'linked-list' as const,
      items: order.map((entry, idx) => ({
        id: `lru-${entry.k}`,
        value: `${entry.k}:${entry.v}`,
        state: entry.k === hlKey ? state : 'default',
        pointer: idx === 0 && idx === order.length - 1 ? 'MRU/LRU' : idx === 0 ? 'MRU' : idx === order.length - 1 ? 'LRU' : undefined,
      })),
      note: note ?? `Capacity ${order.length}/${cap} (left=MRU, right=LRU)`,
    });

    for (const op of ops) {
      if (op.toLowerCase().startsWith('put')) {
        const [k, v] = op.slice(3).trim().split('=').map((s) => s.trim());
        if (!k || !v) return { steps: [], error: `Invalid put "${op}". Use put A=1.` };
        const existingIdx = order.findIndex((e) => e.k === k);
        if (existingIdx !== -1) order.splice(existingIdx, 1);

        if (order.length >= cap) {
          const evicted = order[order.length - 1];
          steps.push({
            visual: render(evicted.k, 'swapping', `Cache full (${cap}/${cap}) before put(${k}=${v})! Which key gets evicted?`),
            codeLine: 6,
            variables: { op: `put(${k},${v})`, capacity: cap, size: order.length },
            ioTrace: { input: rawInput, currentOutput: order.map((e) => e.k).join(' → '), log: `Cache full, evict LRU key` },
            explanation: `Cache is at capacity ${cap}. Before inserting ${k}=${v}, we must evict the Least Recently Used (LRU) tail node.`,
            challenge: {
              type: 'direct',
              prompt: `Cache is full! Click the LRU node that will be EVICTED to make room for ${k}=${v}.`,
              expectedIds: [`lru-${evicted.k}`],
              hint: 'The LRU (Least Recently Used) item is at the rightmost tail of the DLL.',
              explanation: `${evicted.k}:${evicted.v} is at the LRU tail, so it is evicted first.`,
            },
          });
          order.pop();
        }
        order.unshift({ k, v });
        steps.push({
          visual: render(k, 'found', `Inserted ${k}:${v} at MRU head`),
          codeLine: 5,
          variables: { op: `put(${k},${v})`, mru: order[0].k, lru: order[order.length - 1].k },
          ioTrace: { input: rawInput, currentOutput: order.map((e) => `${e.k}:${e.v}`).join(' → '), log: `put(${k}=${v}) → moved to MRU` },
          explanation: `Placed ${k}:${v} at the MRU head of the Doubly Linked List.`,
        });
      } else if (op.toLowerCase().startsWith('get')) {
        const k = op.slice(3).trim();
        const idx = order.findIndex((e) => e.k === k);
        if (idx === -1) {
          steps.push({
            visual: render(undefined, 'default', `get(${k}) → CACHE MISS (-1)`),
            codeLine: 2,
            variables: { op: `get(${k})`, result: -1 },
            ioTrace: { input: rawInput, currentOutput: 'MISS (-1)', log: `get(${k}) → -1 (miss)` },
            explanation: `Key ${k} is not in the HashMap → return -1.`,
          });
        } else {
          const [entry] = order.splice(idx, 1);
          order.unshift(entry);
          steps.push({
            visual: render(k, 'active', `get(${k}) → HIT (${entry.v}), promoted to MRU!`),
            codeLine: 3,
            variables: { op: `get(${k})`, result: entry.v, mru: k },
            ioTrace: { input: rawInput, currentOutput: `HIT (${entry.v})`, log: `get(${k})=${entry.v} → promoted to MRU` },
            explanation: `Cache HIT! Returned ${entry.v} and promoted ${k} to the MRU head.`,
          });
        }
      }
    }
    return { steps };
  },
};

export const lfuCacheAlgo: AlgorithmModule = {
  id: 'lfu-cache',
  name: 'LFU Cache (freq_map + min_freq)',
  category: 'systems-cache',
  visualizerType: 'linear',
  summary: 'Evicts the Least Frequently Used key (breaking ties by LRU) in O(1) using `key_map`, `freq_map` of DLLs, and `min_freq`.',
  inputPlaceholder: '2 | put A=1, put B=2, get A, put C=3',
  inputHelp: 'Format: capacity | put K=V, get K',
  presets: [
    { label: 'Classic LC 460 (cap=2)', input: '2 | put A=1, put B=2, get A, put C=3' },
  ],
  pseudocode: [
    'key_map = {}   # k -> (val, freq)',
    'freq_map = defaultdict(OrderedDict)  # freq -> LRU keys',
    'min_freq = 0',
    'def touch(k): move k from freq_map[f] to freq_map[f+1]',
    '    if not freq_map[min_freq]: min_freq += 1',
    'def evict(): pop oldest key from freq_map[min_freq]',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(1)',
    timeWorst: 'O(1)',
    space: 'O(capacity)',
    explanation: 'Tracking `min_freq` avoids scanning frequencies during eviction, keeping both get and put strictly O(1).',
  },
  interviewPrep: {
    pattern: 'Two-Level HashMap + Frequency Buckets (LFU)',
    gotcha: 'When inserting a brand-new key, ALWAYS reset `min_freq = 1`! And when incrementing a key from `min_freq`, increment `min_freq += 1` only if that old bucket becomes empty.',
    classicProblems: ['LFU Cache (LC 460)', 'All O`one Data Structure (LC 432)'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: capacity | put A=1, get A, ...' };
    const cap = Number(parts[0].trim());
    if (!Number.isInteger(cap) || cap < 1 || cap > 5) return { steps: [], error: 'Capacity must be 1..5.' };
    const ops = parts[1].split(',').map((s) => s.trim()).filter(Boolean);

    const items: { k: string; v: string; f: number; seq: number }[] = [];
    let seq = 0;
    const steps: AlgorithmStep[] = [];

    const minFreq = () => (items.length ? Math.min(...items.map((i) => i.f)) : 0);
    const render = (hl?: string, state: ItemState = 'active', note?: string) => ({
      kind: 'linear' as const,
      structure: 'queue' as const,
      items: items.map((e) => ({
        id: `lfu-${e.k}`,
        value: `${e.k}:${e.v} (f=${e.f})`,
        state: e.k === hl ? state : 'default',
        pointer: e.f === minFreq() ? 'min_freq' : undefined,
      })),
      note: note ?? `min_freq = ${minFreq()} | size ${items.length}/${cap}`,
    });

    for (const op of ops) {
      if (op.toLowerCase().startsWith('put')) {
        const [k, v] = op.slice(3).trim().split('=').map((s) => s.trim());
        const existing = items.find((i) => i.k === k);
        if (existing) {
          existing.v = v;
          existing.f++;
          existing.seq = ++seq;
        } else {
          if (items.length >= cap) {
            const mf = minFreq();
            const victim = items.filter((i) => i.f === mf).sort((a, b) => a.seq - b.seq)[0];
            steps.push({
              visual: render(victim.k, 'swapping', `Evicting LFU victim ${victim.k} (freq=${victim.f}, oldest in min_freq=${mf})`),
              codeLine: 5,
              variables: { min_freq: mf, evicted: victim.k },
              ioTrace: { input: rawInput, currentOutput: `Evicted ${victim.k}`, log: `Evict ${victim.k} (f=${victim.f})` },
              explanation: `Cache full! Evicting ${victim.k} because it is the oldest key in bucket min_freq=${mf}.`,
              challenge: {
                type: 'direct',
                prompt: `Cache is full! Click the key LFU will evict (lowest frequency, LRU tie-breaker).`,
                expectedIds: [`lfu-${victim.k}`],
                hint: `Look for the key with min_freq=${mf}.`,
                explanation: `${victim.k} has frequency ${victim.f} (the minimum), so LFU evicts ${victim.k}.`,
              },
            });
            items.splice(items.indexOf(victim), 1);
          }
          items.push({ k, v, f: 1, seq: ++seq });
        }
        steps.push({
          visual: render(k, 'found', `put(${k}=${v}) → min_freq=${minFreq()}`),
          codeLine: 3,
          variables: { op: `put(${k},${v})`, min_freq: minFreq() },
          ioTrace: { input: rawInput, currentOutput: items.map((i) => `${i.k}(f=${i.f})`).join(', '), log: `put(${k}=${v})` },
          explanation: `Inserted/updated ${k}=${v}. Current min_freq = ${minFreq()}.`,
        });
      } else if (op.toLowerCase().startsWith('get')) {
        const k = op.slice(3).trim();
        const item = items.find((i) => i.k === k);
        if (item) {
          item.f++;
          item.seq = ++seq;
          steps.push({
            visual: render(k, 'active', `get(${k}) HIT → freq incremented to ${item.f}`),
            codeLine: 4,
            variables: { op: `get(${k})`, new_freq: item.f, min_freq: minFreq() },
            ioTrace: { input: rawInput, currentOutput: `HIT ${item.v} (f=${item.f})`, log: `get(${k}): freq → ${item.f}` },
            explanation: `Hit ${k}=${item.v}: promoted to freq_map[${item.f}].`,
          });
        }
      }
    }
    return { steps };
  },
};

export const consistentHashing: AlgorithmModule = {
  id: 'consistent-hashing',
  name: 'Consistent Hashing Ring',
  category: 'systems-cache',
  visualizerType: 'graph',
  summary: 'Maps servers (and virtual nodes) onto a 0-359° hash ring so adding/removing a node only remaps ~1/N of keys instead of rehashing everything.',
  inputPlaceholder: 'S1:30, S2:140, S3:260 | K1:80, K2:200, K3:310',
  inputHelp: 'Format: Server:angle,... | Key:angle,... (0-359°)',
  presets: [
    { label: '3 Servers + 3 Keys', input: 'S1:30, S2:140, S3:260 | K1:80, K2:200, K3:310' },
    { label: 'With Virtual Node S1#2', input: 'S1:30, S1#2:210, S2:120, S3:300 | K1:180, K2:330' },
  ],
  pseudocode: [
    'ring = sorted((hash(node), node) for node in servers)',
    'def route(key):',
    '    pos = hash(key) % 360',
    '    idx = bisect_left(ring, (pos, ""))',
    '    return ring[idx % len(ring)]  # clockwise wrap-around!',
  ],
  complexity: {
    timeBest: 'O(log(N · V))',
    timeAverage: 'O(log(N · V))',
    timeWorst: 'O(log(N · V))',
    space: 'O(N · V)',
    explanation: 'Binary search (`bisect_left`) finds the first clockwise server on the ring in O(log(N·V)) where V is virtual nodes per server.',
  },
  interviewPrep: {
    pattern: 'Distributed Systems Sharding (Consistent Hashing + Virtual Nodes)',
    gotcha: 'Why virtual nodes? With only 3 physical nodes, hash angles can cluster unevenly causing hot shards. Giving each server 100-200 virtual positions balances load!',
    classicProblems: ['Design Distributed Cache (Redis/Memcached)', 'Design DynamoDB / Cassandra Partitioning', 'Design Load Balancer'],
  },
  generateSteps(rawInput) {
    const [sPart, kPart] = rawInput.split('|');
    const servers = (sPart ?? '').split(',').map((s) => s.trim()).filter(Boolean).map((tok) => {
      const [id, deg] = tok.split(':');
      return { id: id.trim(), deg: Number(deg) % 360 };
    });
    const keys = (kPart ?? '').split(',').map((s) => s.trim()).filter(Boolean).map((tok) => {
      const [id, deg] = tok.split(':');
      return { id: id.trim(), deg: Number(deg) % 360 };
    });
    if (servers.length < 2 || keys.length < 1 || servers.some((s) => Number.isNaN(s.deg)) || keys.some((k) => Number.isNaN(k.deg))) {
      return { steps: [], error: 'Use format: S1:30, S2:140, S3:260 | K1:80, K2:200' };
    }
    servers.sort((a, b) => a.deg - b.deg);

    const toXY = (deg: number, r = 36) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: 50 + r * Math.cos(rad), y: 50 + r * Math.sin(rad) };
    };

    const steps: AlgorithmStep[] = [];
    const ringEdges = servers.map((s, i) => ({
      from: s.id,
      to: servers[(i + 1) % servers.length].id,
      state: 'default' as const,
    }));

    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const owner = servers.find((s) => s.deg >= key.deg) ?? servers[0];
      const nodes: GraphNode[] = [
        ...servers.map((s) => {
          const { x, y } = toXY(s.deg, 36);
          return { id: s.id, label: s.id, x, y, state: (s.id === owner.id ? 'found' : 'sorted') as ItemState, badge: `${s.deg}°` };
        }),
        { id: key.id, label: key.id, ...toXY(key.deg, 24), state: 'active', badge: `${key.deg}°` },
      ];

      steps.push({
        visual: {
          kind: 'graph',
          nodes,
          edges: [...ringEdges, { from: key.id, to: owner.id, state: 'active' }],
          auxLabel: 'Clockwise Routing',
          auxItems: [`${key.id} (${key.deg}°) → ${owner.id} (${owner.deg}°)`],
        },
        codeLine: 4,
        variables: { key: `${key.id} @ ${key.deg}°`, owner: `${owner.id} @ ${owner.deg}°` },
        ioTrace: { input: rawInput, currentOutput: `${key.id} → ${owner.id}`, log: `Routed ${key.id} (${key.deg}°) clockwise to ${owner.id} (${owner.deg}°)` },
        explanation: `Walking clockwise from ${key.deg}°, the first server encountered is ${owner.id} at ${owner.deg}°.`,
        challenge:
          i === 0
            ? {
                type: 'direct',
                prompt: `Key ${key.id} hashes to ${key.deg}°. Click the first server clockwise on the ring that owns ${key.id}.`,
                expectedIds: [owner.id],
                hint: 'Find the smallest server angle ≥ key angle (wrapping around 360° → 0° if needed).',
                explanation: `${owner.id} at ${owner.deg}° is the first server clockwise from ${key.deg}°.`,
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const rateLimiterBucket: AlgorithmModule = {
  id: 'rate-limiter',
  name: 'Rate Limiter (Token Bucket)',
  category: 'systems-cache',
  visualizerType: 'linear',
  summary: 'Refills tokens at a steady rate up to burst capacity; each incoming request consumes 1 token or gets rejected with HTTP 429.',
  inputPlaceholder: 'cap:3, refill:1 | t=0, t=0, t=0, t=0, t=2',
  inputHelp: 'Format: cap:N, refill:R | request timestamps t=...',
  presets: [
    { label: 'Burst + HTTP 429 + Refill', input: 'cap:3, refill:1 | t=0, t=0, t=0, t=0, t=2' },
  ],
  pseudocode: [
    'tokens = min(cap, tokens + (now - last_ts) * refill_rate)',
    'last_ts = now',
    'if tokens >= 1:',
    '    tokens -= 1; return 200  # ALLOW',
    'else: return 429             # TOO MANY REQUESTS',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(1)',
    timeWorst: 'O(1)',
    space: 'O(1) per user',
    explanation: 'Only stores `(tokens, last_ts)` per user/API key, no background timer thread needed because refill is computed lazily on each request!',
  },
  interviewPrep: {
    pattern: 'Token Bucket vs Sliding Window Log Rate Limiter',
    gotcha: 'Token Bucket allows short bursts up to `cap` in O(1) memory, while Sliding Window Log enforces strict rolling counts at O(requests-per-window) memory.',
    classicProblems: ['Design Rate Limiter (System Design)', 'Logger Rate Limiter (LC 359)', 'Design Hit Counter (LC 362)'],
  },
  generateSteps(rawInput) {
    const m = rawInput.match(/cap:(\d+),\s*refill:(\d+)\s*\|(.+)/i);
    if (!m) return { steps: [], error: 'Use format: cap:3, refill:1 | t=0, t=0, t=0, t=0, t=2' };
    const cap = Number(m[1]);
    const refill = Number(m[2]);
    const times = m[3].split(',').map((s) => Number(s.replace(/t=/i, '').trim()));
    if (times.some((t) => Number.isNaN(t)) || cap < 1 || cap > 6) return { steps: [], error: 'Invalid cap (1..6) or timestamps.' };

    let tokens = cap;
    let lastTs = times[0];
    const results: string[] = [];
    const steps: AlgorithmStep[] = [];

    times.forEach((now, idx) => {
      const gained = Math.max(0, now - lastTs) * refill;
      tokens = Math.min(cap, tokens + gained);
      lastTs = now;
      const allowed = tokens >= 1;
      if (allowed) tokens -= 1;
      results.push(allowed ? '200' : '429');

      steps.push({
        visual: {
          kind: 'linear',
          structure: 'stack',
          items: Array.from({ length: tokens }, (_, i) => ({
            id: `tok-${i}`,
            value: 'TOKEN',
            state: allowed ? 'found' : 'swapping',
          })),
          note: `Req #${idx + 1} at t=${now} (+${gained} refilled) → ${allowed ? '200 OK' : '429 REJECTED'} | ${tokens}/${cap} tokens left`,
        },
        codeLine: allowed ? 3 : 4,
        variables: { req: idx + 1, t: now, refilled: gained, status: allowed ? '200 OK' : '429', tokens_left: tokens },
        ioTrace: { input: rawInput, currentOutput: results.join(', '), log: `t=${now}: ${allowed ? 'ALLOW (200)' : 'THROTTLE (429)'}` },
        explanation: allowed
          ? `Refilled +${gained}. Consumed 1 token → 200 OK (${tokens}/${cap} left).`
          : `Bucket empty (0 tokens)! Request throttled with HTTP 429.`,
        challenge:
          !allowed
            ? {
                type: 'predict',
                prompt: `At t=${now}, tokens=0. What HTTP status does the Token Bucket return?`,
                options: ['429 Too Many Requests', '200 OK'],
                expectedAnswer: '429 Too Many Requests',
                hint: 'No tokens are available to consume.',
                explanation: 'With 0 tokens left, the rate limiter rejects the request with HTTP 429.',
              }
            : undefined,
      });
    });

    return { steps };
  },
};
