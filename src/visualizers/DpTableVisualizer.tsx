import React from 'react';
import { DpTableVisual, VisualizerInteraction } from '../core/types';

interface Props {
  visual: DpTableVisual;
  interaction: VisualizerInteraction;
}

export const DpTableVisualizer: React.FC<Props> = ({ visual, interaction }) => {
  return (
    <div className="viz-container dp-viz">
      {visual.formula && <div className="viz-note formula-note">{visual.formula}</div>}
      <div className="dp-table-scroll">
        <table className="dp-table">
          <thead>
            <tr>
              <th className="dp-corner">DP</th>
              {visual.colHeaders.map((col, c) => (
                <th key={c}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visual.cells.map((row, r) => (
              <tr key={r}>
                <th>{visual.rowHeaders[r]}</th>
                {row.map((cell) => {
                  const isWrong = interaction.wrongId === cell.id;
                  const isCorrect = interaction.correctIds.includes(cell.id);
                  return (
                    <td key={cell.id}>
                      <button
                        type="button"
                        disabled={!interaction.enabled}
                        onClick={() => interaction.enabled && interaction.onSelect(cell.id)}
                        className={[
                          'dp-cell',
                          `state-${cell.state}`,
                          interaction.enabled ? 'clickable' : '',
                          isWrong ? 'shake-wrong' : '',
                          isCorrect ? 'pulse-correct' : '',
                        ].join(' ')}
                      >
                        {cell.value}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
