import React from 'react';

export type AppRoute =
  | 'home'
  | 'notion'
  | 'path'
  | 'explore'
  | 'concept'
  | 'lab'
  | 'practice'
  | 'revision'
  | 'stats';

interface Props {
  route: AppRoute;
  theme: 'dark' | 'light';
  weakCount: number;
  streak: number;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: string; section: 'learn' | 'work' }[] = [
  { id: 'home', label: 'Home', icon: 'H', section: 'learn' },
  { id: 'notion', label: 'My Notion Plan', icon: 'N', section: 'learn' },
  { id: 'path', label: 'Learning Path', icon: 'L', section: 'learn' },
  { id: 'explore', label: 'Explore Concepts', icon: 'E', section: 'learn' },
  { id: 'lab', label: 'Visual Lab', icon: 'V', section: 'work' },
  { id: 'practice', label: 'Practice', icon: 'P', section: 'work' },
  { id: 'revision', label: 'Revision', icon: 'R', section: 'learn' },
  { id: 'stats', label: 'Statistics', icon: 'S', section: 'learn' },
];

export const AppNav: React.FC<Props> = ({
  route,
  theme,
  weakCount,
  streak,
  onNavigate,
  onToggleTheme,
}) => {
  return (
    <aside className="app-rail">
      <div className="rail-brand" onClick={() => onNavigate('home')}>
        <div className="rail-logo">CS</div>
        <div>
          <div className="rail-title">CsLearner</div>
          <div className="rail-status">
            <span className="status-dot" /> Online · Python
          </div>
        </div>
      </div>

      <nav className="rail-nav">
        <div className="rail-section-label">Learning</div>
        {NAV_ITEMS.filter((i) => i.section === 'learn').map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            title={item.label}
            className={`rail-btn ${route === item.id || (route === 'concept' && item.id === 'explore') ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="rail-icon">{item.icon}</span>
            <span className="rail-label">{item.label}</span>
            {item.id === 'revision' && weakCount > 0 && (
              <span className="rail-badge warn">{weakCount}</span>
            )}
          </button>
        ))}

        <div className="rail-section-label">Workspace</div>
        {NAV_ITEMS.filter((i) => i.section === 'work').map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            title={item.label}
            className={`rail-btn ${route === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="rail-icon">{item.icon}</span>
            <span className="rail-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="rail-footer">
        <div className="rail-streak" title="Current prediction streak">
          Streak <strong>{streak}</strong>
        </div>
        <button
          type="button"
          className="theme-btn"
          onClick={onToggleTheme}
          title="Toggle Dark / Light theme"
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
    </aside>
  );
};
