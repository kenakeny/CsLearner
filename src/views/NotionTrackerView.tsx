import React, { useCallback, useEffect, useState } from 'react';
import { ALGORITHMS } from '../algorithms';
import {
  NOTION_CLUSTERS,
  PYTHON_CHEATSHEET,
} from '../data/notionProblems';
import { AlgorithmModule } from '../core/types';

interface Props {
  onOpenLab: (algo: AlgorithmModule, mode?: 'watch' | 'predict' | 'implement') => void;
}

const NOTION_STATE_KEY = 'cslearner_notion_sync_v1';

interface LocalNotionState {
  done: Record<string, boolean>;
  notes: Record<string, string>;
}

function loadNotionState(): LocalNotionState {
  const defaults: Record<string, boolean> = {};
  NOTION_CLUSTERS.forEach((c) =>
    c.problems.forEach((p) => {
      if (p.doneInNotion) defaults[p.id] = true;
    })
  );
  try {
    const raw = localStorage.getItem(NOTION_STATE_KEY);
    if (!raw) return { done: defaults, notes: {} };
    const parsed = JSON.parse(raw) as LocalNotionState;
    return { done: { ...defaults, ...parsed.done }, notes: parsed.notes ?? {} };
  } catch {
    return { done: defaults, notes: {} };
  }
}

export const NotionTrackerView: React.FC<Props> = ({ onOpenLab }) => {
  const [tab, setTab] = useState<'swe' | 'cheatsheet'>('swe');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [query, setQuery] = useState('');
  const [state, setState] = useState<LocalNotionState>(() => loadNotionState());

  const [connected, setConnected] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [showConnect, setShowConnect] = useState(false);
  const [tokenInput, setTokenInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(NOTION_STATE_KEY, JSON.stringify(state));
    } catch {
    }
  }, [state]);

  const pullFromNotion = useCallback(async (preserveLocalTrue = false) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch('/api/notion/pull');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to pull from Notion');
      setState((prev) => {
        const merged = { ...prev.done };
        for (const [k, v] of Object.entries(data.done as Record<string, boolean>)) {
          merged[k] = preserveLocalTrue ? Boolean(prev.done[k] || v) : Boolean(v);
        }
        return { ...prev, done: merged };
      });
      setConnected(true);
      const warnSuffix =
        Array.isArray(data.warnings) && data.warnings.length > 0
          ? ` (${data.warnings.join('; ')})`
          : '';
      setSyncMsg(`Synced ${data.matchedCount} checkboxes from Notion${warnSuffix}`);
    } catch (err) {
      setConnected(false);
      setSyncError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/notion/status')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.connected) {
          pullFromNotion(false);
        }
      })
      .catch(() => {
      });
    return () => {
      active = false;
    };
  }, [pullFromNotion]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch('/api/notion/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not connect to Notion');
      setState((prev) => {
        const merged = { ...prev.done };
        for (const [k, v] of Object.entries(data.done as Record<string, boolean>)) {
          merged[k] = Boolean(prev.done[k] || v);
        }
        return { ...prev, done: merged };
      });
      setConnected(true);
      setShowConnect(false);
      setTokenInput('');
      setSyncMsg(`Connected! Synced ${data.matchedCount} checkboxes from Notion.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Connection failed');
    } finally {
      setSyncing(false);
    }
  };

  const allSwe = NOTION_CLUSTERS.flatMap((c) => c.problems);
  const doneCount = allSwe.filter((p) => state.done[p.id]).length;
  const nextUp = allSwe.find((p) => !state.done[p.id]);
  const pct = Math.round((doneCount / allSwe.length) * 100);

  const toggleDone = async (id: string) => {
    const nextChecked = !state.done[id];
    setState((prev) => ({
      ...prev,
      done: { ...prev.done, [id]: nextChecked },
    }));

    if (!connected) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch('/api/notion/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: id, checked: nextChecked }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update Notion');
      setSyncMsg(`Updated ${id.toUpperCase()} in Notion (${nextChecked ? 'checked' : 'unchecked'})`);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        done: { ...prev.done, [id]: !nextChecked },
      }));
      setSyncError(err instanceof Error ? err.message : 'Failed to sync toggle to Notion');
    } finally {
      setSyncing(false);
    }
  };

  const setNote = (id: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [id]: text },
    }));
  };

  const launchLab = (algoId: string) => {
    const found = ALGORITHMS.find((a) => a.id === algoId) ?? ALGORITHMS[0];
    onOpenLab(found, 'predict');
  };

  const q = query.trim().toLowerCase();

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">
            {connected ? 'Live Two-Way Notion Sync Active' : 'Imported from Notion · LeetCode & Interview Prep'}
          </div>
          <h1>My Notion Study Plan</h1>
          <p className="page-sub">
            Your 58-problem SWE pattern roadmap and Python Survival Cheatsheet, wired directly
            into the Visual Lab.
          </p>
        </div>
        <div className="header-actions">
          {connected ? (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => pullFromNotion(false)}
                disabled={syncing}
              >
                {syncing ? 'Syncing...' : '↻ Pull from Notion'}
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowConnect((s) => !s)}
              >
                Replace Token
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowConnect((s) => !s)}
            >
              Connect Live Notion Sync
            </button>
          )}
          {nextUp && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => launchLab(nextUp.labAlgoId)}
            >
              Next Up: #{nextUp.lc} {nextUp.title} →
            </button>
          )}
        </div>
      </header>

      {showConnect && (
        <section className="surface-card connect-card">
          <div className="card-head">
            <h3>Enable Live Two-Way Checkbox Sync with Notion</h3>
            <button type="button" className="btn-ghost" onClick={() => setShowConnect(false)}>
              Close
            </button>
          </div>
          <ol className="connect-steps">
            <li>
              Create a free Internal Integration at{' '}
              <a
                href="https://www.notion.so/profile/integrations"
                target="_blank"
                rel="noreferrer"
                className="notion-link"
              >
                notion.so/profile/integrations ↗
              </a>{' '}
              and copy its secret (<code>ntn_...</code>).
            </li>
            <li>
              Open your <strong>LeetCode &amp; Interview Prep</strong> page in Notion → click{' '}
              <code>...</code> (top right) → <strong>Connections</strong> → connect your new
              integration.
            </li>
            <li>
              Paste the secret below. It is saved to gitignored <code>.env.local</code> and only
              sent to Notion&apos;s official API.
            </li>
          </ol>
          <form className="input-form" onSubmit={handleConnect}>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="ntn_..."
              aria-label="Notion Integration Token"
            />
            <button type="submit" className="btn-primary" disabled={syncing}>
              {syncing ? 'Connecting...' : 'Save & Sync Now'}
            </button>
          </form>
        </section>
      )}

      {syncMsg && <div className="sync-banner ok">Synced: {syncMsg}</div>}
      {syncError && <div className="sync-banner err">Error: {syncError}</div>}

      <section className="surface-card">
        <div className="card-head">
          <div>
            <strong>
              SWE Roadmap Progress: {doneCount} / {allSwe.length} solved ({pct}%)
            </strong>
            <div className="muted-text">
              40-min daily loop: 5m edge cases &amp; Big-O → 20m Python → 10m dry-run → 5m log
              &ldquo;why it broke&rdquo; note.
            </div>
          </div>
          <div className="mode-tabs">
            <button
              type="button"
              className={tab === 'swe' ? 'active' : ''}
              onClick={() => setTab('swe')}
            >
              58 SWE Problems
            </button>
            <button
              type="button"
              className={tab === 'cheatsheet' ? 'active' : ''}
              onClick={() => setTab('cheatsheet')}
            >
              Python Cheatsheet
            </button>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
      </section>

      {tab === 'swe' && (
        <>
          <div className="filter-bar">
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your 58 problems by LC #, name, or invariant..."
            />
            <div className="filter-chips">
              {(
                [
                  ['all', `All (${allSwe.length})`],
                  ['todo', `Remaining (${allSwe.length - doneCount})`],
                  ['done', `Completed (${doneCount})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${statusFilter === id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="roadmap-stack">
            {NOTION_CLUSTERS.map((cluster) => {
              const filtered = cluster.problems.filter((p) => {
                const isDone = Boolean(state.done[p.id]);
                if (statusFilter === 'done' && !isDone) return false;
                if (statusFilter === 'todo' && isDone) return false;
                if (!q) return true;
                return (
                  p.title.toLowerCase().includes(q) ||
                  String(p.lc).includes(q) ||
                  cluster.name.toLowerCase().includes(q) ||
                  cluster.invariant.toLowerCase().includes(q)
                );
              });
              if (filtered.length === 0) return null;

              const clusterDone = cluster.problems.filter((p) => state.done[p.id]).length;

              return (
                <section key={cluster.id} className="roadmap-section">
                  <div className="roadmap-head">
                    <div>
                      <div className="roadmap-step-tag">{cluster.family}</div>
                      <h2>{cluster.name}</h2>
                      <div className="gotcha-box">
                        <strong>Invariant:</strong> {cluster.invariant}
                      </div>
                    </div>
                    <span
                      className={`pill ${
                        clusterDone === cluster.problems.length ? 'pill-green' : 'pill-primary'
                      }`}
                    >
                      {clusterDone} / {cluster.problems.length} done
                    </span>
                  </div>

                  <div className="list-stack">
                    {filtered.map((p) => {
                      const isDone = Boolean(state.done[p.id]);
                      return (
                        <div key={p.id} className={`notion-row ${isDone ? 'done' : ''}`}>
                          <label className="notion-check">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleDone(p.id)}
                            />
                            <span className="notion-lc">#{p.lc}</span>
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noreferrer"
                              className="notion-link"
                            >
                              {p.title} ↗
                            </a>
                          </label>

                          <input
                            type="text"
                            className="notion-note-input"
                            value={state.notes[p.id] ?? ''}
                            onChange={(e) => setNote(p.id, e.target.value)}
                            placeholder='Log "why it broke" note...'
                          />

                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => launchLab(p.labAlgoId)}
                          >
                            Visual Lab →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}

      {tab === 'cheatsheet' && (
        <section className="surface-card">
          <h3>Python Survival Cheatsheet (from Notion)</h3>
          <pre className="code-block cheatsheet-pre">{PYTHON_CHEATSHEET}</pre>
        </section>
      )}
    </div>
  );
};
