import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {error: string | null}> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error: error.message + '\n' + error.stack };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ background: '#020408', color: '#00f2ff', padding: '2rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', fontSize: '14px' }}>
          <h2 style={{ color: '#ff4444' }}>⚠️ App Error</h2>
          <p>{this.state.error}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
)
