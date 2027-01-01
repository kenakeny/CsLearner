import React, { useState } from 'react';
import { ALGORITHMS } from '../algorithms';
import { computeMastery, isWeakConcept, LearningStore } from '../core/progress';
import { AlgorithmModule } from '../core/types';

interface Props {
  store: LearningStore;
  onOpenLab: (algo: AlgorithmModule, mode?: 'watch' | 'predict' | 'implement') => void;
}

export const RevisionView: React.FC<Props> = ({ store, onOpenLab }) => {
  const weakAlgos = ALGORITHMS.filter((a) => isWeakConcept(store.algoStats[a.id]));
  const sessionPool = weakAlgos.length > 0 ? weakAlgos : ALGORITHMS.slice(0, 6);

  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const current = sessionPool[cardIdx % sessionPool.length];

  return (
    <div className="page-container narrow">
      <header className="page-header">
        <div>
          <div className="page-eyebrow">Spaced Repetition · Active Recall</div>
          <h1>Revision Centre</h1>
          <p className="page-sub">
            Automatically surfaces concepts with wrong predictions, repeated hints, or low mastery
            for focused daily recall.
          </p>
        </div>
      </header>

      <section className="surface-card recall-card">
        <div className="card-head">
          <span className="pill pill-amber">
            Daily Recall · Card {(cardIdx % sessionPool.length) + 1} / {sessionPool.length}
          </span>
          <span className="muted-text">
            Mastery: {computeMastery(store.algoStats[current.id])}%
          </span>
        </div>

        <h2>{current.name}</h2>
        <p className="recall-question">
          Before revealing: what is the <strong>core pattern</strong>,{' '}
          <strong>average time/space complexity</strong>, and the main{' '}
          <strong>Python interview gotcha</strong> for {current.name}?
        </p>

        {revealed ? (
          <div className="recall-answer">
            <div className="recall-row">
              <strong>Pattern:</strong> {current.interviewPrep?.pattern ?? current.name}
            </div>
            <div className="recall-row">
              <strong>Complexity:</strong> Time {current.complexity.timeAverage} · Space{' '}
              {current.complexity.space}
            </div>
            <div className="recall-row">
              <strong>Gotcha:</strong>{' '}
              {current.interviewPrep?.gotcha ?? current.complexity.explanation}
            </div>
          </div>
        ) : null}

        <div className="card-actions">
          {!revealed ? (
            <button type="button" className="btn-primary" onClick={() => setRevealed(true)}>
              Reveal Answer
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onOpenLab(current, 'predict')}
              >
                Trace in Visual Lab →
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setRevealed(false);
                  setCardIdx((i) => i + 1);
                }}
              >
                Next Recall Card →
              </button>
            </>
          )}
        </div>
      </section>

      <section className="surface-card">
        <h3>Flagged for Revision ({weakAlgos.length})</h3>
        {weakAlgos.length === 0 ? (
          <p className="muted-text">
            No weak concepts detected yet. Keep practicing in Predict Mode. Any topic with 2 or more
            mistakes or hints appears here automatically.
          </p>
        ) : (
          <div className="list-stack">
            {weakAlgos.map((algo) => {
              const s = store.algoStats[algo.id];
              return (
                <div key={algo.id} className="list-row">
                  <div>
                    <div className="list-title">{algo.name}</div>
                    <div className="list-sub">
                      {s?.wrongPredictions ?? 0} mistakes · {s?.hintsUsed ?? 0} hints · Mastery{' '}
                      {computeMastery(s)}%
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onOpenLab(algo, 'predict')}
                  >
                    Re-trace →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
