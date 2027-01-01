import React, { useState } from 'react';
import { ALGORITHMS, CATEGORY_ORDER } from '../algorithms';
import { AlgorithmModule, CATEGORY_LABELS } from '../core/types';

interface Props {
  selectedId: string;
  onSelect: (algo: AlgorithmModule) => void;
}

export const Sidebar: React.FC<Props> = ({ selectedId, onSelect }) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-title">CsLearner</div>
        <div className="brand-sub">Python DSA · LeetCode</div>
      </div>

      <div className="sidebar-search">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${ALGORITHMS.length} patterns (e.g. LRU, Dijkstra, BFS)...`}
          aria-label="Search algorithms"
        />
      </div>

      <nav className="sidebar-nav">
        {CATEGORY_ORDER.map((cat) => {
          const items = ALGORITHMS.filter(
            (a) =>
              a.category === cat &&
              (!q ||
                a.name.toLowerCase().includes(q) ||
                a.summary.toLowerCase().includes(q) ||
                (a.interviewPrep?.pattern.toLowerCase().includes(q) ?? false))
          );
          if (items.length === 0) return null;

          return (
            <div key={cat} className="nav-group">
              <div className="nav-group-title">
                <span>{CATEGORY_LABELS[cat]}</span>
                <span className="nav-count">{items.length}</span>
              </div>
              {items.map((algo) => (
                <button
                  key={algo.id}
                  type="button"
                  className={`nav-item ${algo.id === selectedId ? 'active' : ''}`}
                  onClick={() => onSelect(algo)}
                >
                  <span>{algo.name}</span>
                  {algo.difficulty === 'Hard' && <span className="hard-tag">HARD</span>}
                </button>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
