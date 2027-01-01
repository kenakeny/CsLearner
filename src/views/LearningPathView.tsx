import React from 'react';
import { ALGORITHMS, CATEGORY_ORDER } from '../algorithms';
import { getCurriculumMeta } from '../core/curriculum';
import { computeMastery, LearningStore } from '../core/progress';
import { AlgorithmModule, CATEGORY_LABELS } from '../core/types';

interface Props {
  store: LearningStore;
  onOpenConcept: (algo: AlgorithmModule) => void;
  onOpenLab: (algo: AlgorithmModule) => void;
}

export const LearningPathView: React.FC<Props> = ({ store, onOpenConcept, onOpenLab }) => {
  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Structured Progression · Dependency Roadmap</div>
          <h1>Learning Path</h1>
          <p className="page-sub">
            Follow the 5 interview-prep tracks in order. Prerequisites are shown on every track,
            while every lesson remains open if you want to jump ahead.
          </p>
        </div>
      </header>

      <div className="roadmap-stack">
        {CATEGORY_ORDER.map((cat, trackIdx) => {
          const items = ALGORITHMS.filter((a) => a.category === cat);
          const firstMeta = getCurriculumMeta(items[0]);
          const avgMastery = Math.round(
            items.reduce((acc, a) => acc + computeMastery(store.algoStats[a.id]), 0) /
              Math.max(1, items.length)
          );

          return (
            <section key={cat} className="roadmap-section">
              <div className="roadmap-head">
                <div>
                  <div className="roadmap-step-tag">Track 0{trackIdx + 1}</div>
                  <h2>{CATEGORY_LABELS[cat]}</h2>
                  <div className="prereq-row">
                    <span className="muted-label">Prerequisites:</span>
                    {firstMeta.prerequisites.map((p) => (
                      <span key={p} className="prereq-chip">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="roadmap-progress">
                  <div className="roadmap-pct">{avgMastery}% mastery</div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${avgMastery}%` }} />
                  </div>
                </div>
              </div>

              <div className="lesson-grid">
                {items.map((algo) => {
                  const meta = getCurriculumMeta(algo);
                  const mastery = computeMastery(store.algoStats[algo.id]);
                  const statusLabel =
                    mastery >= 75 ? 'Mastered' : mastery > 0 ? 'In Progress' : 'Not Started';

                  return (
                    <div key={algo.id} className="lesson-card">
                      <div className="lesson-card-top">
                        <span
                          className={`pill ${
                            mastery >= 75
                              ? 'pill-green'
                              : mastery > 0
                              ? 'pill-blue'
                              : 'pill-muted'
                          }`}
                        >
                          {statusLabel}
                        </span>
                        <span className="lesson-time">~{meta.estMinutes}m</span>
                      </div>
                      <h3 className="lesson-title">{algo.name}</h3>
                      <p className="lesson-summary">{algo.summary}</p>
                      <div className="lesson-meta">
                        <span>{meta.difficulty}</span>
                        <span>·</span>
                        <code>{algo.complexity.timeAverage}</code>
                      </div>
                      <div className="lesson-actions">
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => onOpenConcept(algo)}
                        >
                          Concept
                        </button>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => onOpenLab(algo)}
                        >
                          Open Lab →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
