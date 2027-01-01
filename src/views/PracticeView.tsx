import React, { useMemo, useState } from 'react';
import { ALGORITHMS } from '../algorithms';
import { getCurriculumMeta } from '../core/curriculum';
import { computeMastery, LearningStore } from '../core/progress';
import { AlgorithmModule, CATEGORY_LABELS } from '../core/types';

type ChallengeFilter = 'all' | 'hard' | 'predict' | 'trace' | 'implement';

interface Props {
  store: LearningStore;
  onOpenLab: (algo: AlgorithmModule, mode?: 'watch' | 'predict' | 'implement') => void;
  onUseHint: (algoId: string) => void;
}

export const PracticeView: React.FC<Props> = ({ store, onOpenLab, onUseHint }) => {
  const [filter, setFilter] = useState<ChallengeFilter>('all');
  const [query, setQuery] = useState('');
  const [hintTierMap, setHintTierMap] = useState<Record<string, number>>({});

  const algoCapabilities = useMemo(() => {
    const map = new Map<string, { hasChallenge: boolean; stepCount: number }>();
    for (const algo of ALGORITHMS) {
      const { steps } = algo.generateSteps(algo.presets[0].input);
      map.set(algo.id, {
        hasChallenge: steps.some((s) => Boolean(s.challenge)),
        stepCount: steps.length,
      });
    }
    return map;
  }, []);

  const q = query.trim().toLowerCase();
  const items = ALGORITHMS.filter((algo) => {
    const cap = algoCapabilities.get(algo.id);
    if (filter === 'hard' && algo.difficulty !== 'Hard') return false;
    if (filter === 'predict' && !cap?.hasChallenge) return false;
    if (filter === 'trace' && (cap?.stepCount ?? 0) < 4) return false;
    if (!q) return true;
    return (
      algo.name.toLowerCase().includes(q) ||
      algo.summary.toLowerCase().includes(q) ||
      (algo.interviewPrep?.pattern.toLowerCase().includes(q) ?? false)
    );
  });

  const revealNextHint = (algoId: string) => {
    setHintTierMap((prev) => {
      const next = Math.min(4, (prev[algoId] ?? 0) + 1);
      return { ...prev, [algoId]: next };
    });
    onUseHint(algoId);
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Active Problem-Solving · Progressive Hints</div>
          <h1>Practice Arena</h1>
          <p className="page-sub">
            Apply patterns to unfamiliar problems. Instead of jumping straight to answers, unlock
            progressive hints one tier at a time.
          </p>
        </div>
      </header>

      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${items.length} of ${ALGORITHMS.length} challenges...`}
          aria-label="Search practice challenges"
        />
        <div className="filter-chips">
          {(
            [
              ['all', `All Challenges (${ALGORITHMS.length})`],
              ['hard', 'FAANG Hard'],
              ['predict', 'Predict Next State'],
              ['trace', 'Trace Execution'],
              ['implement', 'Implement in Python'],
            ] as [ChallengeFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`chip-btn ${filter === id ? 'active' : ''}`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="lesson-grid">
        {items.map((algo) => {
          const meta = getCurriculumMeta(algo);
          const mastery = computeMastery(store.algoStats[algo.id]);
          const tier = hintTierMap[algo.id] ?? 0;

          return (
            <div key={algo.id} className="lesson-card practice-card">
              <div className="lesson-card-top">
                <span className={`pill ${meta.difficulty === 'Hard' ? 'pill-red' : 'pill-primary'}`}>
                  {meta.difficulty}
                </span>
                <span className="lesson-time">
                  ~{meta.estMinutes}m · {mastery}%
                </span>
              </div>
              <h3 className="lesson-title">{algo.name}</h3>
              <div className="practice-pattern">
                {algo.interviewPrep?.pattern ?? CATEGORY_LABELS[algo.category]}
              </div>
              {algo.interviewPrep && (
                <div className="practice-problems">
                  {algo.interviewPrep.classicProblems.slice(0, 2).join(' · ')}
                </div>
              )}

              {tier > 0 && (
                <div className="progressive-hints">
                  {meta.progressiveHints.slice(0, tier).map((h, i) => (
                    <div key={i} className="hint-tier">
                      <strong>Hint {i + 1}/4:</strong> <pre className="hint-pre">{h}</pre>
                    </div>
                  ))}
                </div>
              )}

              <div className="lesson-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => revealNextHint(algo.id)}
                  disabled={tier >= 4}
                >
                  {tier === 0 ? 'Hint (1/4)' : tier < 4 ? `Next Hint (${tier + 1}/4)` : 'All Hints Shown'}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    onOpenLab(algo, filter === 'implement' ? 'implement' : 'predict')
                  }
                >
                  {filter === 'implement' ? 'Implement →' : 'Solve in Lab →'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
