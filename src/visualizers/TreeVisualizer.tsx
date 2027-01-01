import React from 'react';
import { TreeVisual, VisualizerInteraction } from '../core/types';

interface Props {
  visual: TreeVisual;
  interaction: VisualizerInteraction;
}

export const TreeVisualizer: React.FC<Props> = ({ visual, interaction }) => {
  const nodeMap = new Map(visual.nodes.map((n) => [n.id, n]));

  return (
    <div className="viz-container tree-viz">
      <svg className="graph-svg" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet">
        {visual.nodes.map((node) => {
          if (!node.parentId) return null;
          const parent = nodeMap.get(node.parentId);
          if (!parent) return null;
          return (
            <line
              key={`edge-${parent.id}-${node.id}`}
              x1={(parent.x / 100) * 600}
              y1={(parent.y / 100) * 340}
              x2={(node.x / 100) * 600}
              y2={(node.y / 100) * 340}
              className="graph-edge edge-default"
            />
          );
        })}

        {visual.nodes.map((node) => {
          const cx = (node.x / 100) * 600;
          const cy = (node.y / 100) * 340;
          const isWrong = interaction.wrongId === node.id;
          const isCorrect = interaction.correctIds.includes(node.id);

          return (
            <g
              key={node.id}
              transform={`translate(${cx}, ${cy})`}
              role={interaction.enabled ? 'button' : undefined}
              tabIndex={interaction.enabled ? 0 : undefined}
              aria-label={interaction.enabled ? `Select tree node ${node.label}` : undefined}
              className={[
                'graph-node-group',
                interaction.enabled ? 'clickable' : '',
                isWrong ? 'shake-wrong' : '',
                isCorrect ? 'pulse-correct' : '',
              ].join(' ')}
              onClick={() => interaction.enabled && interaction.onSelect(node.id)}
              onKeyDown={(e) => {
                if (interaction.enabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  interaction.onSelect(node.id);
                }
              }}
            >
              <circle r="22" className={`graph-node state-${node.state}`} />
              <text textAnchor="middle" dy="5" className="graph-node-label">
                {node.label}
              </text>
              {node.badge && (
                <g transform="translate(0, -32)">
                  <rect x="-18" y="-9" width="36" height="17" rx="5" className="node-badge-bg" />
                  <text textAnchor="middle" dy="3" className="node-badge-text">
                    {node.badge}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {visual.auxLabel && (
        <div className="aux-strip">
          <span className="aux-title">{visual.auxLabel}:</span>
          <div className="aux-items">
            {visual.auxItems && visual.auxItems.length > 0 ? (
              visual.auxItems.map((item, i) => (
                <span key={i} className="aux-chip">
                  {item}
                </span>
              ))
            ) : (
              <span className="aux-empty">empty</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
