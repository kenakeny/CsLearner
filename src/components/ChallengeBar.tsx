import React, { useState } from 'react';
import { StepChallenge } from '../core/types';

export interface ChallengeStatus {
  solved: boolean;
  revealed?: boolean;
  hintRecorded?: boolean;
  attempts: number;
  lastWrong: boolean;
  showHint: boolean;
}

interface Props {
  challenge: StepChallenge;
  status: ChallengeStatus;
  onPredictSubmit: (answer: string) => void;
  onToggleHint: () => void;
  onReveal: () => void;
}

export const ChallengeBar: React.FC<Props> = ({
  challenge,
  status,
  onPredictSubmit,
  onToggleHint,
  onReveal,
}) => {
  const [textVal, setTextVal] = useState('');

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textVal.trim()) return;
    onPredictSubmit(textVal.trim());
    setTextVal('');
  };

  return (
    <div
      className={[
        'challenge-bar',
        status.solved ? 'challenge-solved' : status.lastWrong ? 'challenge-wrong' : '',
      ].join(' ')}
    >
      <div className="challenge-header">
        <span className="challenge-badge">
          {challenge.type === 'direct' ? 'TRY & GUESS · CLICK VISUAL' : 'TRY & GUESS · PREDICT'}
        </span>
        <div className="challenge-actions">
          {!status.solved && (
            <>
              <button type="button" className="btn-ghost" onClick={onToggleHint}>
                {status.showHint ? 'Hide Hint' : 'Hint'}
              </button>
              <button type="button" className="btn-ghost" onClick={onReveal}>
                Show Answer
              </button>
            </>
          )}
        </div>
      </div>

      <div className="challenge-prompt">{challenge.prompt}</div>

      {!status.solved && challenge.type === 'direct' && (
        <div className="challenge-sub">
          Click directly on the highlighted bars, nodes, or cells above to test your answer.
        </div>
      )}

      {!status.solved && challenge.type === 'predict' && (
        <div className="challenge-inputs">
          {challenge.options ? (
            <div className="challenge-options">
              {challenge.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="btn-option"
                  onClick={() => onPredictSubmit(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <form className="challenge-form" onSubmit={handleForm}>
              <input
                type="text"
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                placeholder="Type your prediction..."
              />
              <button type="submit" className="btn-primary">
                Check
              </button>
            </form>
          )}
        </div>
      )}

      {status.showHint && !status.solved && (
        <div className="challenge-hint">
          <strong>Hint:</strong> {challenge.hint}
        </div>
      )}

      <div aria-live="polite">
        {status.lastWrong && !status.solved && (
          <div className="challenge-feedback wrong">
            Not quite! Try again or click <strong>Hint</strong>. ({status.attempts} attempt
            {status.attempts === 1 ? '' : 's'})
          </div>
        )}

        {status.solved && (
          <div className="challenge-feedback right">
            <strong>{status.revealed ? 'Answer revealed:' : 'Correct!'}</strong>{' '}
            {challenge.explanation}
          </div>
        )}
      </div>
    </div>
  );
};
