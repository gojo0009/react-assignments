import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="empty-state" style={{ marginTop: '3rem', padding: '4.5rem 2rem' }}>
      <div className="empty-icon" style={{ color: '#a5b4fc' }}>
        <Compass size={32} />
      </div>
      <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>404 — Page Not Found</h1>
      <p className="empty-desc">
        The article or route you tried to open does not exist inside InkFlow Pro.
      </p>
      <Link to="/blogs" className="btn btn-primary">
        <Home size={16} />
        <span>Return to Blog Feed</span>
      </Link>
    </div>
  );
};
