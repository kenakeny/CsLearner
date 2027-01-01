import React from 'react';

interface Props {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  interactiveMode: boolean;
  blockedByChallenge: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onSeek: (idx: number) => void;
  onSpeedChange: (ms: number) => void;
  onToggleMode: (interactive: boolean) => void;
}

export const PlaybackControls: React.FC<Props> = ({
  stepIndex,
  totalSteps,
  isPlaying,
  speedMs,
  interactiveMode,
  blockedByChallenge,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  onSeek,
  onSpeedChange,
  onToggleMode,
}) => {
  return (
    <div className="playback-bar">
      <div className="playback-left">
        <button type="button" className="btn-ctrl" onClick={onReset} title="Reset to step 1">
          ⏮
        </button>
        <button
          type="button"
          className="btn-ctrl"
          onClick={onPrev}
          disabled={stepIndex <= 0}
          title="Previous step"
        >
          ◀
        </button>
        <button
          type="button"
          className="btn-primary btn-play"
          onClick={onTogglePlay}
          disabled={blockedByChallenge && !isPlaying}
        >
          {isPlaying ? 'Pause' : stepIndex >= totalSteps - 1 ? 'Replay' : 'Play'}
        </button>
        <button
          type="button"
          className="btn-ctrl"
          onClick={onNext}
          disabled={stepIndex >= totalSteps - 1 || blockedByChallenge}
          title={blockedByChallenge ? 'Solve or reveal the challenge to advance' : 'Next step'}
        >
          ▶
        </button>
      </div>

      <div className="playback-scrub">
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={stepIndex}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Step scrubber"
        />
        <span className="step-counter">
          Step {totalSteps > 0 ? stepIndex + 1 : 0} / {totalSteps}
        </span>
      </div>

      <div className="playback-right">
        <label className="speed-control">
          <span>Speed</span>
          <input
            type="range"
            min={150}
            max={1600}
            step={50}
            value={1750 - speedMs}
            onChange={(e) => onSpeedChange(1750 - Number(e.target.value))}
          />
        </label>

        <div className="mode-toggle" role="group" aria-label="Learning mode">
          <button
            type="button"
            className={!interactiveMode ? 'active' : ''}
            onClick={() => onToggleMode(false)}
          >
            Watch
          </button>
          <button
            type="button"
            className={interactiveMode ? 'active' : ''}
            onClick={() => onToggleMode(true)}
          >
            Try &amp; Guess
          </button>
        </div>
      </div>
    </div>
  );
};
