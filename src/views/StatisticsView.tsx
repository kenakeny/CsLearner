import React from 'react';
import { ALGORITHMS, CATEGORY_ORDER } from '../algorithms';
import { computeMastery, LearningStore } from '../core/progress';
import { CATEGORY_LABELS } from '../core/types';

interface Props {
  store: LearningStore;
}

export const StatisticsView: React.FC<Props> = ({ store }) => {
  const statsList = Object.values(store.algoStats);
  const visitedCount = statsList.filter((s) => s.visits > 0).length;
  const implementedCount = statsList.filter((s) => s.implemented).length;
  const totalHints = statsList.reduce((a, s) => a + s.hintsUsed, 0);

  const avgMastery = Math.round(
    ALGORITHMS.reduce((acc, a) => acc + computeMastery(store.algoStats[a.id]), 0) /
      ALGORITHMS.length
  );
  const accuracy =
    store.totalAttempts > 0 ? Math.round((store.totalCorrect / store.totalAttempts) * 100) : 0;
  const independence =
    store.totalAttempts > 0
      ? Math.max(0, Math.round(100 - (totalHints / Math.max(1, store.totalAttempts)) * 100))
      : 100;

  const metrics = [
    {
      name: 'Concept Mastery',
      value: `${avgMastery}%`,
      desc: 'Weighted understanding across visual traces, predictions, and implementations',
    },
    {
      name: 'Implementation',
      value: `${implementedCount} / ${ALGORITHMS.length}`,
      desc: 'Algorithms written and verified in Implement Mode',
    },
    {
      name: 'Independence',
      value: `${independence}%`,
      desc: 'Ability to solve prediction & coding steps without hints',
    },
    {
      name: 'Efficiency & Accuracy',
      value: `${accuracy}%`,
      desc: `Correct predictions (${store.totalCorrect}/${store.totalAttempts})`,
    },
    {
      name: 'Exploration',
      value: `${visitedCount} / ${ALGORITHMS.length}`,
      desc: 'Unique concepts studied across all 5 tracks',
    },
    {
      name: 'Consistency Streak',
      value: `${store.streak}`,
      desc: 'Consecutive correct predictions without mistakes',
    },
  ];

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Learning Intelligence · Outcome Metrics</div>
          <h1>Learning Statistics</h1>
          <p className="page-sub">
            Measures mastery, independence, and recall rather than raw problem count.
          </p>
        </div>
      </header>

      <section className="stats-grid">
        {metrics.map((m) => (
          <div key={m.name} className="surface-card stat-card">
            <div className="kpi-label">{m.name}</div>
            <div className="stat-big">{m.value}</div>
            <p className="muted-text">{m.desc}</p>
          </div>
        ))}
      </section>

      <section className="surface-card">
        <h3>Mastery by Track</h3>
        <div className="track-bars">
          {CATEGORY_ORDER.map((cat) => {
            const list = ALGORITHMS.filter((a) => a.category === cat);
            const pct = Math.round(
              list.reduce((sum, a) => sum + computeMastery(store.algoStats[a.id]), 0) /
                Math.max(1, list.length)
            );
            return (
              <div key={cat} className="track-bar-row">
                <div className="track-bar-head">
                  <span>{CATEGORY_LABELS[cat]}</span>
                  <strong>{pct}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="surface-card">
        <h3>Recent Activity</h3>
        {store.recentActivity.length === 0 ? (
          <p className="muted-text">No activity logged yet. Open any lesson in the Visual Lab!</p>
        ) : (
          <div className="list-stack">
            {store.recentActivity.slice(0, 8).map((ev, i) => (
              <div key={i} className="list-row">
                <span>{ev.label}</span>
                <span className="muted-text">
                  {new Date(ev.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
