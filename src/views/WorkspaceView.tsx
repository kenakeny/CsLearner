import React, { useEffect, useMemo, useState } from 'react';
import { getCurriculumMeta } from '../core/curriculum';
import { AlgorithmModule, CATEGORY_LABELS, VisualizerInteraction } from '../core/types';
import { Sidebar } from '../components/Sidebar';
import { PlaybackControls } from '../components/PlaybackControls';
import { TracePanel } from '../components/TracePanel';
import { ChallengeBar, ChallengeStatus } from '../components/ChallengeBar';
import { ArrayVisualizer } from '../visualizers/ArrayVisualizer';
import { GraphVisualizer } from '../visualizers/GraphVisualizer';
import { TreeVisualizer } from '../visualizers/TreeVisualizer';
import { LinearVisualizer } from '../visualizers/LinearVisualizer';
import { DpTableVisualizer } from '../visualizers/DpTableVisualizer';

export type WorkspaceMode = 'watch' | 'predict' | 'implement';

interface Props {
  algo: AlgorithmModule;
  initialMode: WorkspaceMode;
  score: { correct: number; attempts: number; streak: number };
  onSelectAlgo: (algo: AlgorithmModule) => void;
  onOpenConcept: (algo: AlgorithmModule) => void;
  onRecordStep: (algoId: string, stepIdx: number, totalSteps: number) => void;
  onRecordPrediction: (algoId: string, correct: boolean) => void;
  onRecordHint: (algoId: string) => void;
  onRecordImplemented: (algoId: string) => void;
}

const INITIAL_CHALLENGE_STATUS: ChallengeStatus = {
  solved: false,
  revealed: false,
  hintRecorded: false,
  attempts: 0,
  lastWrong: false,
  showHint: false,
};

const DRAFTS_KEY = 'cslearner_py_drafts_v1';

function loadDraft(algoId: string, fallback: string): string {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    if (!raw) return fallback;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[algoId] ?? fallback;
  } catch {
    return fallback;
  }
}

function saveDraft(algoId: string, code: string): void {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[algoId] = code;
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(map));
  } catch {
  }
}

export const WorkspaceView: React.FC<Props> = ({
  algo,
  initialMode,
  score,
  onSelectAlgo,
  onOpenConcept,
  onRecordStep,
  onRecordPrediction,
  onRecordHint,
  onRecordImplemented,
}) => {
  const [mode, setMode] = useState<WorkspaceMode>(initialMode);
  const [inputText, setInputText] = useState<string>(algo.presets[0]?.input ?? '');
  const [appliedInput, setAppliedInput] = useState<string>(algo.presets[0]?.input ?? '');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(850);
  const [challengeMap, setChallengeMap] = useState<Record<number, ChallengeStatus>>({});
  const [wrongTargetId, setWrongTargetId] = useState<string | null>(null);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const meta = useMemo(() => getCurriculumMeta(algo), [algo]);
  const [code, setCode] = useState<string>(() => loadDraft(algo.id, meta.starterPython));
  const [hintTier, setHintTier] = useState<number>(0);
  const [implFeedback, setImplFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    saveDraft(algo.id, code);
  }, [algo.id, code]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const { steps, error } = useMemo(
    () => algo.generateSteps(appliedInput),
    [algo, appliedInput]
  );

  const currentStep = steps[stepIndex];
  const currentChallenge = mode === 'predict' ? currentStep?.challenge : undefined;
  const currentChallengeStatus = challengeMap[stepIndex] ?? INITIAL_CHALLENGE_STATUS;
  const blockedByChallenge = Boolean(currentChallenge && !currentChallengeStatus.solved);

  const historyLogs = useMemo(
    () => steps.slice(0, stepIndex + 1).map((s) => s.ioTrace.log),
    [steps, stepIndex]
  );

  useEffect(() => {
    if (steps.length > 0) {
      onRecordStep(algo.id, stepIndex + 1, steps.length);
    }
  }, [algo.id, stepIndex, steps.length, onRecordStep]);

  useEffect(() => {
    if (!isPlaying) return;
    if (blockedByChallenge || stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speedMs, blockedByChallenge]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ') {
        if (tag === 'BUTTON' || tag === 'A' || target?.getAttribute('role') === 'button') return;
        e.preventDefault();
        if (blockedByChallenge) return;
        if (stepIndex >= steps.length - 1) {
          setStepIndex(0);
          setIsPlaying(true);
        } else {
          setIsPlaying((p) => !p);
        }
      } else if (e.key === 'ArrowRight' && !blockedByChallenge) {
        setIsPlaying(false);
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setStepIndex((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setIsPlaying(false);
        setStepIndex(0);
      } else if (e.key === '?') {
        setShowShortcuts((s) => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blockedByChallenge, stepIndex, steps.length]);

  const handleApplyInput = (raw: string) => {
    setInputText(raw);
    setAppliedInput(raw);
    setStepIndex(0);
    setIsPlaying(false);
    setChallengeMap({});
    setWrongTargetId(null);
  };

  const handleRandomInput = () => {
    if (algo.visualizerType === 'array' && !appliedInput.includes('|')) {
      const len = 6;
      const rand = Array.from({ length: len }, () => Math.floor(Math.random() * 19) + 1);
      handleApplyInput(rand.join(', '));
      return;
    }
    const nextIdx = (algo.presets.findIndex((p) => p.input === appliedInput) + 1) % algo.presets.length;
    handleApplyInput(algo.presets[nextIdx].input);
  };

  const recordAttempt = (isCorrect: boolean) => {
    setChallengeMap((prev) => {
      const curr = prev[stepIndex] ?? INITIAL_CHALLENGE_STATUS;
      if (curr.solved) return prev;
      return {
        ...prev,
        [stepIndex]: {
          ...curr,
          solved: isCorrect,
          attempts: curr.attempts + 1,
          lastWrong: !isCorrect,
        },
      };
    });
    onRecordPrediction(algo.id, isCorrect);
  };

  const handleDirectSelect = (id: string) => {
    if (!currentChallenge || currentChallenge.type !== 'direct' || currentChallengeStatus.solved) return;
    const ok = (currentChallenge.expectedIds ?? []).includes(id);
    if (!ok) {
      setWrongTargetId(id);
      window.setTimeout(() => setWrongTargetId(null), 500);
    }
    recordAttempt(ok);
  };

  const handlePredictSubmit = (answer: string) => {
    if (!currentChallenge || currentChallenge.type !== 'predict' || currentChallengeStatus.solved) return;
    const expected = (currentChallenge.expectedAnswer ?? '').trim().toLowerCase();
    recordAttempt(answer.trim().toLowerCase() === expected);
  };

  const handleSelectCodeLine = (lineIdx: number) => {
    const match = steps.findIndex((s, i) => i >= stepIndex && s.codeLine === lineIdx);
    const fallback = steps.findIndex((s) => s.codeLine === lineIdx);
    const target = match !== -1 ? match : fallback;
    if (target !== -1) {
      setIsPlaying(false);
      setStepIndex(target);
    }
  };

  const handleCheckImplementation = () => {
    const trimmed = code.trim();
    const hasDef = /def\s+\w+\s*\(/.test(trimmed);
    const bodyLines = trimmed
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && !l.startsWith('def ') && !l.startsWith('"""') && l !== 'pass');
    if (!hasDef) {
      setImplFeedback({ ok: false, msg: 'Define a Python function using `def ...():`.' });
      return;
    }
    if (bodyLines.length < 3) {
      setImplFeedback({
        ok: false,
        msg: 'Write at least 3 logic lines beyond the starter stub before self-checking (or unlock a progressive hint below).',
      });
      return;
    }
    onRecordImplemented(algo.id);
    setImplFeedback({
      ok: true,
      msg: `Self-check recorded for ${algo.name} (draft saved locally). This browser editor checks structure, not Python runtime execution. Compare line-by-line with the Python Code Trace on the right.`,
    });
  };

  const interaction: VisualizerInteraction = {
    enabled: Boolean(
      currentChallenge && currentChallenge.type === 'direct' && !currentChallengeStatus.solved
    ),
    wrongId: wrongTargetId,
    correctIds:
      currentChallenge && currentChallenge.type === 'direct' && currentChallengeStatus.solved
        ? currentChallenge.expectedIds ?? []
        : [],
    onSelect: handleDirectSelect,
  };

  const renderVisual = () => {
    if (!currentStep) return <div className="viz-empty">Enter valid input to visualize.</div>;
    switch (currentStep.visual.kind) {
      case 'array':
        return <ArrayVisualizer visual={currentStep.visual} interaction={interaction} />;
      case 'graph':
        return <GraphVisualizer visual={currentStep.visual} interaction={interaction} />;
      case 'tree':
        return <TreeVisualizer visual={currentStep.visual} interaction={interaction} />;
      case 'linear':
        return <LinearVisualizer visual={currentStep.visual} interaction={interaction} />;
      case 'dp-table':
        return <DpTableVisualizer visual={currentStep.visual} interaction={interaction} />;
    }
  };

  return (
    <div className="workspace-shell">
      <Sidebar selectedId={algo.id} onSelect={onSelectAlgo} />

      <main className="main-stage">
        <header className="stage-header">
          <div>
            <div className="crumb">
              {CATEGORY_LABELS[algo.category]} ·{' '}
              <button type="button" className="btn-link-inline" onClick={() => onOpenConcept(algo)}>
                Concept Brief
              </button>
            </div>
            <h1>{algo.name}</h1>
            <p className="summary">{algo.summary}</p>
          </div>
          <div className="stage-header-right">
            <div className="mode-tabs" role="tablist" aria-label="Workspace Mode">
              {(['watch', 'predict', 'implement'] as WorkspaceMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  className={mode === m ? 'active' : ''}
                  onClick={() => {
                    setMode(m);
                    setIsPlaying(false);
                  }}
                >
                  {m === 'watch' ? 'Watch' : m === 'predict' ? 'Predict' : 'Implement'}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowShortcuts((s) => !s)}
              title="Keyboard shortcuts (?)"
            >
              ?
            </button>
          </div>
        </header>

        {showShortcuts && (
          <div className="shortcut-banner">
            <span><kbd>Space</kbd> Play/Pause</span>
            <span><kbd>←</kbd> / <kbd>→</kbd> Step</span>
            <span><kbd>R</kbd> Reset</span>
            <span>Click any Python line in Inspector to sync visualizer</span>
          </div>
        )}

        <section className="input-bar">
          <form
            className="input-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleApplyInput(inputText);
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={algo.inputPlaceholder}
              aria-label="Algorithm input"
            />
            <button type="button" className="btn-secondary" onClick={handleRandomInput} title="Random / Next Preset">
              Random
            </button>
            <button type="submit" className="btn-primary">
              Run
            </button>
          </form>
          <div className="preset-row">
            <span className="preset-label">Presets:</span>
            {algo.presets.map((p) => (
              <button
                key={p.label}
                type="button"
                className={`btn-preset ${appliedInput === p.input ? 'active' : ''}`}
                onClick={() => handleApplyInput(p.input)}
              >
                {p.label}
              </button>
            ))}
            <span className="input-help">{algo.inputHelp}</span>
          </div>
          {error && <div className="input-error">{error}</div>}
        </section>

        {mode === 'implement' && (
          <section className="editor-card">
            <div className="editor-head">
              <span className="pill pill-primary">Python 3 · Independent Implementation</span>
              <div className="editor-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setHintTier((t) => Math.min(4, t + 1));
                    onRecordHint(algo.id);
                  }}
                  disabled={hintTier >= 4}
                >
                  {hintTier === 0 ? 'Hint (1/4)' : hintTier < 4 ? `Next Hint (${hintTier + 1}/4)` : 'All Hints'}
                </button>
                <button type="button" className="btn-primary" onClick={handleCheckImplementation}>
                  Self-Check &amp; Save
                </button>
              </div>
            </div>
            <textarea
              className="python-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={9}
            />
            {hintTier > 0 && (
              <div className="progressive-hints">
                {meta.progressiveHints.slice(0, hintTier).map((h, i) => (
                  <div key={i} className="hint-tier">
                    <strong>Hint {i + 1}/4:</strong> <pre className="hint-pre">{h}</pre>
                  </div>
                ))}
              </div>
            )}
            {implFeedback && (
              <div className={`challenge-feedback ${implFeedback.ok ? 'right' : 'wrong'}`}>
                {implFeedback.msg}
              </div>
            )}
          </section>
        )}

        <section className="canvas-card">
          <div className="viz-legend">
            <span className="leg"><i className="dot dot-blue" />Current</span>
            <span className="leg"><i className="dot dot-purple" />Operation</span>
            <span className="leg"><i className="dot dot-green" />Success / Sorted</span>
            <span className="leg"><i className="dot dot-amber" />Candidate</span>
            <span className="leg"><i className="dot dot-red" />Swap / Invalid</span>
            <span className="leg-score">
              Accuracy <strong>{score.correct}/{score.attempts}</strong> · Streak {score.streak}
            </span>
          </div>

          {renderVisual()}

          {currentStep && (
            <div className="step-explanation">
              {blockedByChallenge ? (
                <span>
                  <strong>Step {stepIndex + 1} of {steps.length}:</strong> Predict the next step
                  below to reveal the explanation and trace.
                </span>
              ) : (
                <span>
                  <strong>Step {stepIndex + 1} of {steps.length}:</strong> {currentStep.explanation}
                </span>
              )}
            </div>
          )}
        </section>

        {currentChallenge && (
          <ChallengeBar
            challenge={currentChallenge}
            status={currentChallengeStatus}
            onPredictSubmit={handlePredictSubmit}
            onToggleHint={() => {
              const curr = challengeMap[stepIndex] ?? INITIAL_CHALLENGE_STATUS;
              if (!curr.hintRecorded) onRecordHint(algo.id);
              setChallengeMap((prev) => {
                const c = prev[stepIndex] ?? INITIAL_CHALLENGE_STATUS;
                return {
                  ...prev,
                  [stepIndex]: { ...c, showHint: !c.showHint, hintRecorded: true },
                };
              });
            }}
            onReveal={() => {
              const curr = challengeMap[stepIndex] ?? INITIAL_CHALLENGE_STATUS;
              if (!curr.hintRecorded) onRecordHint(algo.id);
              setChallengeMap((prev) => ({
                ...prev,
                [stepIndex]: {
                  ...(prev[stepIndex] ?? INITIAL_CHALLENGE_STATUS),
                  solved: true,
                  revealed: true,
                  hintRecorded: true,
                  lastWrong: false,
                },
              }));
            }}
          />
        )}

        <PlaybackControls
          stepIndex={stepIndex}
          totalSteps={steps.length}
          isPlaying={isPlaying}
          speedMs={speedMs}
          interactiveMode={mode === 'predict'}
          blockedByChallenge={blockedByChallenge}
          onTogglePlay={() => {
            if (stepIndex >= steps.length - 1) {
              setStepIndex(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }}
          onPrev={() => {
            setIsPlaying(false);
            setStepIndex((i) => Math.max(0, i - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStepIndex((i) => Math.min(steps.length - 1, i + 1));
          }}
          onReset={() => {
            setIsPlaying(false);
            setStepIndex(0);
            setChallengeMap({});
          }}
          onSeek={(idx) => {
            setIsPlaying(false);
            setStepIndex(idx);
          }}
          onSpeedChange={setSpeedMs}
          onToggleMode={(interactive) => {
            setMode(interactive ? 'predict' : 'watch');
            setIsPlaying(false);
          }}
        />

        <section className="history-strip">
          <span className="history-label">History:</span>
          <div className="history-pills">
            {steps.map((s, idx) => (
              <button
                key={idx}
                type="button"
                className={`history-dot ${idx === stepIndex ? 'active' : idx < stepIndex ? 'done' : ''}`}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
                title={`Step ${idx + 1}: ${s.ioTrace.log}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </section>
      </main>

      <TracePanel
        algo={algo}
        step={currentStep}
        historyLogs={historyLogs}
        hideSpoilers={blockedByChallenge}
        onSelectCodeLine={handleSelectCodeLine}
      />
    </div>
  );
};
