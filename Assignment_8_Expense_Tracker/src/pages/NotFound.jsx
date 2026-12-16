import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="empty-state" style={{ marginTop: '3rem', padding: '4.5rem 2rem' }}>
      <div className="empty-icon" style={{ color: '#a5b4fc' }}>
        <Compass size={32} />
      </div>
      <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#ffffff' }}>404 — Page Not Found</h1>
      <p className="empty-desc">
        The route you navigated to does not exist inside SpendFlow Pro. Return to your financial dashboard to continue tracking expenses.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        <Home size={16} />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};
