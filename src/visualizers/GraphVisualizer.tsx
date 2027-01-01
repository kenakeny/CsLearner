import React from 'react';
import { GraphVisual, VisualizerInteraction } from '../core/types';

interface Props {
  visual: GraphVisual;
  interaction: VisualizerInteraction;
}

export const GraphVisualizer: React.FC<Props> = ({ visual, interaction }) => {
  const nodeMap = new Map(visual.nodes.map((n) => [n.id, n]));

  return (
    <div className="viz-container graph-viz">
      <svg className="graph-svg" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid meet">
        {visual.edges.map((edge, idx) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;
          const x1 = (from.x / 100) * 600;
          const y1 = (from.y / 100) * 340;
          const x2 = (to.x / 100) * 600;
          const y2 = (to.y / 100) * 340;
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;

          return (
            <g key={`${edge.from}-${edge.to}-${idx}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={`graph-edge edge-${edge.state}`}
              />
              {edge.weight !== undefined && (
                <g transform={`translate(${mx}, ${my})`}>
                  <rect x="-13" y="-10" width="26" height="20" rx="5" className="edge-weight-bg" />
                  <text textAnchor="middle" dy="4" className="edge-weight-text">
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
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
              aria-label={interaction.enabled ? `Select node ${node.label}` : undefined}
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
              <circle r="24" className={`graph-node state-${node.state}`} />
              <text textAnchor="middle" dy="5" className="graph-node-label">
                {node.label}
              </text>
              {node.badge && (
                <g transform="translate(0, -34)">
                  <rect x="-20" y="-10" width="40" height="18" rx="6" className="node-badge-bg" />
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
