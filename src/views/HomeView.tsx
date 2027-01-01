import React from 'react';
import { ALGORITHMS, CATEGORY_ORDER } from '../algorithms';
import { getCurriculumMeta } from '../core/curriculum';
import { computeMastery, isWeakConcept, LearningStore } from '../core/progress';
import { AlgorithmModule, CATEGORY_LABELS } from '../core/types';
import { AppRoute } from '../components/AppNav';

interface Props {
  store: LearningStore;
  onOpenLab: (algo: AlgorithmModule) => void;
  onOpenConcept: (algo: AlgorithmModule) => void;
  onNavigate: (route: AppRoute) => void;
}

export const HomeView: React.FC<Props> = ({ store, onOpenLab, onOpenConcept, onNavigate }) => {
  const lastAlgo = ALGORITHMS.find((a) => a.id === store.lastAlgoId) ?? ALGORITHMS[0];
  const lastMeta = getCurriculumMeta(lastAlgo);
  const lastMastery = computeMastery(store.algoStats[lastAlgo.id]);

  const dayIdx = new Date().getDate() % ALGORITHMS.length;
  const dailyAlgo = ALGORITHMS[dayIdx];

  const weakAlgos = ALGORITHMS.filter((a) => isWeakConcept(store.algoStats[a.id])).slice(0, 4);
  const masteredCount = ALGORITHMS.filter((a) => computeMastery(store.algoStats[a.id]) >= 75).length;
  const accuracy =
    store.totalAttempts > 0 ? Math.round((store.totalCorrect / store.totalAttempts) * 100) : 0;

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Computer Science Laboratory · Python FAANG Prep</div>
          <h1>Welcome back to CsLearner</h1>
          <p className="page-sub">
            Understand before memorising. Visualise before abstracting. Practice before progressing.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-secondary" onClick={() => onNavigate('notion')}>
            My Notion 58
          </button>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('path')}>
            View Roadmap
          </button>
          <button type="button" className="btn-primary" onClick={() => onOpenLab(lastAlgo)}>
            Continue Lab →
          </button>
        </div>
      </header>

      <section className="hero-card">
        <div className="hero-left">
          <span className="pill pill-primary">Continue Learning</span>
          <h2>{lastAlgo.name}</h2>
          <p>{lastAlgo.summary}</p>
          <div className="meta-row">
            <span>{CATEGORY_LABELS[lastAlgo.category]}</span>
            <span>·</span>
            <span>{lastMeta.difficulty}</span>
            <span>·</span>
            <span>~{lastMeta.estMinutes} min</span>
            <span>·</span>
            <span>Mastery {lastMastery}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.max(6, lastMastery)}%` }} />
          </div>
        </div>
        <div className="hero-cta">
          <button type="button" className="btn-primary btn-lg" onClick={() => onOpenLab(lastAlgo)}>
            Resume Interactive Lesson →
          </button>
          <button type="button" className="btn-ghost" onClick={() => onOpenConcept(lastAlgo)}>
            Read Concept Overview
          </button>
        </div>
      </section>

      <section className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Concepts Mastered</span>
          <strong className="kpi-value">
            {masteredCount} <span className="kpi-unit">/ {ALGORITHMS.length}</span>
          </strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Prediction Accuracy</span>
          <strong className="kpi-value">{accuracy}%</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Current Streak</span>
          <strong className="kpi-value">{store.streak}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Needs Revision</span>
          <strong className="kpi-value">{weakAlgos.length}</strong>
        </div>
      </section>

      <div className="two-col-grid">
        <section className="surface-card">
          <div className="card-head">
            <h3>Daily Interview Challenge</h3>
            <span className="pill pill-amber">Predict + Trace</span>
          </div>
          <div className="daily-title">{dailyAlgo.name}</div>
          <p className="muted-text">{dailyAlgo.summary}</p>
          {dailyAlgo.interviewPrep && (
            <div className="gotcha-box">
              <strong>Pattern:</strong> {dailyAlgo.interviewPrep.pattern}
            </div>
          )}
          <div className="card-actions">
            <button type="button" className="btn-primary" onClick={() => onOpenLab(dailyAlgo)}>
              Start Challenge
            </button>
            <button type="button" className="btn-ghost" onClick={() => onOpenConcept(dailyAlgo)}>
              Concept Brief
            </button>
          </div>
        </section>

        <section className="surface-card">
          <div className="card-head">
            <h3>Weak Concepts &amp; Revision</h3>
            <button type="button" className="btn-link" onClick={() => onNavigate('revision')}>
              Open Revision →
            </button>
          </div>
          {weakAlgos.length === 0 ? (
            <div className="empty-hint">
              No weak concepts flagged yet. Use <strong>Predict Mode</strong> in the Visual Lab.
              Concepts with repeated mistakes or hints appear here for spaced repetition.
            </div>
          ) : (
            <div className="list-stack">
              {weakAlgos.map((algo) => {
                const stat = store.algoStats[algo.id];
                return (
                  <div key={algo.id} className="list-row">
                    <div>
                      <div className="list-title">{algo.name}</div>
                      <div className="list-sub">
                        Mastery {computeMastery(stat)}% · {stat?.wrongPredictions ?? 0} mistakes
                      </div>
                    </div>
                    <button type="button" className="btn-secondary" onClick={() => onOpenLab(algo)}>
                      Revise
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="surface-card">
        <div className="card-head">
          <h3>Curriculum Tracks</h3>
          <button type="button" className="btn-link" onClick={() => onNavigate('path')}>
            Full Roadmap →
          </button>
        </div>
        <div className="track-mini-grid">
          {CATEGORY_ORDER.map((cat) => {
            const list = ALGORITHMS.filter((a) => a.category === cat);
            const avg = Math.round(
              list.reduce((sum, a) => sum + computeMastery(store.algoStats[a.id]), 0) /
                Math.max(1, list.length)
            );
            return (
              <button
                key={cat}
                type="button"
                className="track-mini-card"
                onClick={() => onNavigate('path')}
              >
                <div className="track-mini-title">{CATEGORY_LABELS[cat]}</div>
                <div className="track-mini-meta">
                  {list.length} lessons · {avg}% mastery
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${avg}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
