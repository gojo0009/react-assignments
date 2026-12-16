import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="empty-state" style={{ marginTop: '3rem', padding: '4.5rem 2rem' }}>
      <div className="empty-icon" style={{ color: '#a78bfa' }}>
        <Compass size={32} />
      </div>
      <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>404 — Page Not Found</h1>
      <p className="empty-desc">
        The store route you requested does not exist inside StoreFlow Pro.
      </p>
      <Link to="/shop" className="btn btn-primary">
        <Home size={16} />
        <span>Return to Shop</span>
      </Link>
    </div>
  );
};
