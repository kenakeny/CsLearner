import React from 'react';
import { ArrayVisual, VisualizerInteraction } from '../core/types';

interface Props {
  visual: ArrayVisual;
  interaction: VisualizerInteraction;
}

export const ArrayVisualizer: React.FC<Props> = ({ visual, interaction }) => {
  const maxVal = Math.max(...visual.items.map((i) => Math.abs(i.value)), 1);

  return (
    <div className="viz-container array-viz">
      {visual.note && <div className="viz-note">{visual.note}</div>}
      <div className="array-bars">
        {visual.items.map((item, idx) => {
          const heightPct = Math.max(18, Math.round((Math.abs(item.value) / maxVal) * 100));
          const isWrong = interaction.wrongId === item.id;
          const isCorrect = interaction.correctIds.includes(item.id);
          const pointer = visual.pointers?.[idx];

          return (
            <button
              key={item.id}
              type="button"
              className={[
                'array-col',
                interaction.enabled ? 'clickable' : '',
                isWrong ? 'shake-wrong' : '',
                isCorrect ? 'pulse-correct' : '',
              ].join(' ')}
              disabled={!interaction.enabled}
              onClick={() => interaction.enabled && interaction.onSelect(item.id)}
              title={`Index ${idx}: ${item.value}`}
            >
              <div className="array-bar-wrap">
                <div
                  className={`array-bar state-${item.state}`}
                  style={{ height: `${heightPct}%` }}
                >
                  <span className="array-val">{item.value}</span>
                </div>
              </div>
              <span className="array-idx">[{idx}]</span>
              <span className="array-ptr">{pointer ?? '\u00A0'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
