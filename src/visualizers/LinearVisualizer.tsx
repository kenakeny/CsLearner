import React from 'react';
import { LinearVisual, VisualizerInteraction } from '../core/types';

interface Props {
  visual: LinearVisual;
  interaction: VisualizerInteraction;
}

export const LinearVisualizer: React.FC<Props> = ({ visual, interaction }) => {
  const isStack = visual.structure === 'stack';

  return (
    <div className="viz-container linear-viz">
      {visual.note && <div className="viz-note">{visual.note}</div>}
      <div className={`linear-track structure-${visual.structure}`}>
        {visual.items.length === 0 ? (
          <div className="linear-empty">(empty {visual.structure})</div>
        ) : (
          visual.items.map((item, idx) => {
            const isWrong = interaction.wrongId === item.id;
            const isCorrect = interaction.correctIds.includes(item.id);
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  disabled={!interaction.enabled}
                  onClick={() => interaction.enabled && interaction.onSelect(item.id)}
                  className={[
                    'linear-node',
                    `state-${item.state}`,
                    interaction.enabled ? 'clickable' : '',
                    isWrong ? 'shake-wrong' : '',
                    isCorrect ? 'pulse-correct' : '',
                  ].join(' ')}
                >
                  <span className="linear-val">{item.value}</span>
                  {item.pointer && <span className="linear-ptr">{item.pointer}</span>}
                </button>
                {!isStack && idx < visual.items.length - 1 && (
                  <span className="linear-arrow">→</span>
                )}
              </React.Fragment>
            );
          })
        )}
        {visual.structure === 'linked-list' && visual.items.length > 0 && (
          <>
            <span className="linear-arrow">→</span>
            <span className="linear-null">NULL</span>
          </>
        )}
      </div>
    </div>
  );
};
