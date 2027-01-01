import React, { useState } from 'react';
import { ALGORITHMS, CATEGORY_ORDER } from '../algorithms';
import { getCurriculumMeta } from '../core/curriculum';
import { computeMastery, LearningStore } from '../core/progress';
import { AlgorithmCategory, AlgorithmModule, CATEGORY_LABELS } from '../core/types';

interface ExploreProps {
  store: LearningStore;
  onSelectConcept: (algo: AlgorithmModule) => void;
  onOpenLab: (algo: AlgorithmModule) => void;
}

export const ExploreConceptsView: React.FC<ExploreProps> = ({
  store,
  onSelectConcept,
  onOpenLab,
}) => {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<AlgorithmCategory | 'all'>('all');

  const q = query.trim().toLowerCase();
  const filtered = ALGORITHMS.filter((a) => {
    if (activeCat !== 'all' && a.category !== activeCat) return false;
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      (a.interviewPrep?.pattern.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Concept Library · {ALGORITHMS.length} Modules</div>
          <h1>Explore Concepts</h1>
          <p className="page-sub">
            Browse every data structure, algorithm, and cache design pattern before
            jumping into the interactive lab.
          </p>
        </div>
      </header>

      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by name, pattern, or keyword (e.g. LRU, Dijkstra, Knapsack)..."
        />
        <div className="filter-chips">
          <button
            type="button"
            className={`chip-btn ${activeCat === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCat('all')}
          >
            All ({ALGORITHMS.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip-btn ${activeCat === cat ? 'active' : ''}`}
              onClick={() => setActiveCat(cat)}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="lesson-grid">
        {filtered.map((algo) => {
          const mastery = computeMastery(store.algoStats[algo.id]);
          return (
            <div key={algo.id} className="lesson-card">
              <div className="lesson-card-top">
                <span className="pill pill-muted">{CATEGORY_LABELS[algo.category]}</span>
                <span className="lesson-time">{mastery}%</span>
              </div>
              <h3 className="lesson-title">{algo.name}</h3>
              <p className="lesson-summary">{algo.summary}</p>
              <div className="lesson-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onSelectConcept(algo)}
                >
                  Overview
                </button>
                <button type="button" className="btn-primary" onClick={() => onOpenLab(algo)}>
                  Visual Lab →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ConceptProps {
  algo: AlgorithmModule;
  mastery: number;
  onStartLesson: (algo: AlgorithmModule) => void;
  onBack: () => void;
}

export const ConceptOverviewView: React.FC<ConceptProps> = ({
  algo,
  mastery,
  onStartLesson,
  onBack,
}) => {
  const meta = getCurriculumMeta(algo);
  const related = ALGORITHMS.filter((a) => a.category === algo.category && a.id !== algo.id).slice(
    0,
    3
  );

  return (
    <div className="page-container narrow">
      <button type="button" className="btn-ghost back-btn" onClick={onBack}>
        ← Back to Explore
      </button>

      <header className="concept-hero">
        <div className="meta-row">
          <span className="pill pill-primary">{CATEGORY_LABELS[algo.category]}</span>
          <span>{meta.difficulty}</span>
          <span>·</span>
          <span>~{meta.estMinutes} min</span>
          <span>·</span>
          <span>Mastery {mastery}%</span>
        </div>
        <h1>{algo.name}</h1>
        <p className="concept-lead">{algo.summary}</p>
        <div className="concept-cta-row">
          <button
            type="button"
            className="btn-primary btn-lg"
            onClick={() => onStartLesson(algo)}
          >
            Start Interactive Lesson →
          </button>
        </div>
      </header>

      <div className="two-col-grid">
        <section className="surface-card">
          <h3>Why It Matters</h3>
          <p className="muted-text">{meta.whyItMatters}</p>
          {algo.interviewPrep && (
            <div className="gotcha-box">
              <strong>Interview Gotcha:</strong> {algo.interviewPrep.gotcha}
            </div>
          )}
        </section>

        <section className="surface-card">
          <h3>Time &amp; Space Complexity</h3>
          <div className="complexity-pills">
            <div>
              <span>Best</span>
              <strong>{algo.complexity.timeBest}</strong>
            </div>
            <div>
              <span>Average</span>
              <strong>{algo.complexity.timeAverage}</strong>
            </div>
            <div>
              <span>Worst</span>
              <strong>{algo.complexity.timeWorst}</strong>
            </div>
            <div>
              <span>Space</span>
              <strong>{algo.complexity.space}</strong>
            </div>
          </div>
          <p className="muted-text">{algo.complexity.explanation}</p>
        </section>
      </div>

      <section className="surface-card">
        <h3>Python Algorithm Blueprint</h3>
        <pre className="code-block">
          {algo.pseudocode.map((line, i) => (
            <div key={i} className="code-line">
              <span className="line-no">{i + 1}</span>
              <span>{line}</span>
            </div>
          ))}
        </pre>
      </section>

      {algo.interviewPrep && (
        <section className="surface-card">
          <h3>Classic FAANG Problems</h3>
          <div className="prep-problems">
            {algo.interviewPrep.classicProblems.map((p) => (
              <span key={p} className="prob-tag">
                {p}
              </span>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="surface-card">
          <h3>Related Concepts</h3>
          <div className="related-row">
            {related.map((r) => (
              <button
                key={r.id}
                type="button"
                className="btn-secondary"
                onClick={() => onStartLesson(r)}
              >
                {r.name} →
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
