import React from 'react';
import { AlgorithmModule, AlgorithmStep } from '../core/types';

interface Props {
  algo: AlgorithmModule;
  step: AlgorithmStep | undefined;
  historyLogs: string[];
  hideSpoilers?: boolean;
  onSelectCodeLine?: (lineIdx: number) => void;
}

export const TracePanel: React.FC<Props> = ({
  algo,
  step,
  historyLogs,
  hideSpoilers = false,
  onSelectCodeLine,
}) => {
  const visibleLogs = hideSpoilers ? historyLogs.slice(0, -1) : historyLogs;
  return (
    <aside className="trace-panel">
      <section className="panel-card">
        <h3>Input → Output Trace</h3>
        <div className="io-grid">
          <div className="io-row">
            <span className="io-label">Input</span>
            <code className="io-val">{step?.ioTrace.input ?? '-'}</code>
          </div>
          <div className="io-row">
            <span className="io-label">Output</span>
            <code className="io-val io-out">
              {hideSpoilers ? 'Solve prediction to reveal' : step?.ioTrace.currentOutput ?? '-'}
            </code>
          </div>
        </div>
        <div className="trace-log">
          {visibleLogs.slice(-5).map((line, i) => (
            <div key={i} className="trace-log-line">
              • {line}
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <h3>Python Code Trace</h3>
        <pre className="code-block">
          {algo.pseudocode.map((line, idx) => (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => onSelectCodeLine?.(idx)}
              onKeyDown={(e) => e.key === 'Enter' && onSelectCodeLine?.(idx)}
              className={`code-line clickable-line ${!hideSpoilers && step?.codeLine === idx ? 'active' : ''}`}
              title="Click to jump visualizer to this line"
            >
              <span className="line-no">{idx + 1}</span>
              <span>{line}</span>
            </div>
          ))}
        </pre>
      </section>

      <section className="panel-card">
        <h3>Live Variables</h3>
        <div className="var-grid">
          {hideSpoilers ? (
            <span className="muted">Hidden during Predict challenge</span>
          ) : step && Object.keys(step.variables).length > 0 ? (
            Object.entries(step.variables).map(([k, v]) => (
              <div key={k} className="var-chip">
                <span className="var-key">{k}</span>
                <span className="var-val">{String(v)}</span>
              </div>
            ))
          ) : (
            <span className="muted">No active variables</span>
          )}
        </div>
      </section>

      <section className="panel-card">
        <h3>Complexity</h3>
        <div className="complexity-pills">
          <div>
            <span>Best</span>
            <strong>{algo.complexity.timeBest}</strong>
          </div>
          <div>
            <span>Avg</span>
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
        <p className="panel-text">{algo.complexity.explanation}</p>
      </section>

      {algo.interviewPrep && (
        <section className="panel-card interview-card">
          <h3>FAANG Interview Prep</h3>
          <div className="prep-pattern">{algo.interviewPrep.pattern}</div>
          <p className="panel-text">
            <strong>Gotcha:</strong> {algo.interviewPrep.gotcha}
          </p>
          <div className="prep-problems">
            {algo.interviewPrep.classicProblems.map((prob) => (
              <span key={prob} className="prob-tag">
                {prob}
              </span>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
};
