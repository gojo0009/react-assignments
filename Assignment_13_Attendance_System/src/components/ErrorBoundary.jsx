import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('AttendFlow ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div style={{ maxWidth: 480, background: '#111827', border: '1px solid rgba(244,63,94,0.4)', borderRadius: 16, padding: '2rem', textAlign: 'center' }}>
            <AlertTriangle size={34} color="#fda4af" style={{ marginBottom: 12 }} />
            <h2 style={{ marginBottom: 8 }}>Something Went Wrong</h2>
            <p style={{ color: '#94a3b8', marginBottom: 20, fontSize: '0.9rem' }}>
              {this.state.error?.toString()}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => window.location.reload()} className="btn btn-secondary">
                <RefreshCw size={14} /> Reload
              </button>
              <button onClick={() => (window.location.href = '/dashboard')} className="btn btn-primary">
                <Home size={14} /> Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
