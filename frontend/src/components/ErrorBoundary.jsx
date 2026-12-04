import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unknown UI error' };
  }

  componentDidCatch(error, info) {
    console.error('JARVIS UI Error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="auth">
        <div className="auth-card">
          <div className="brand big">
            <div className="brand-orb">⚡</div>
            <div><b>JARVIS</b><span>UI ERROR</span></div>
          </div>
          <h2>JARVIS UI needs a refresh</h2>
          <p>{this.state.message}</p>
          <button className="primary full" onClick={() => window.location.reload()}>
            Reload JARVIS
          </button>
        </div>
      </div>
    );
  }
}
