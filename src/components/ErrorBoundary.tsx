import React from 'react';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="page-container narrow">
          <div className="surface-card">
            <h2>Something went wrong</h2>
            <p className="muted-text">{this.state.error.message}</p>
            <div className="card-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => this.setState({ error: null })}
              >
                Try Recover
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => window.location.reload()}
              >
                Reload App
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
