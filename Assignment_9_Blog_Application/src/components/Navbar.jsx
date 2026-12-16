import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Feather,
  BookOpen,
  PenSquare,
  Wifi,
  WifiOff,
  RefreshCw,
  Menu,
  X
} from 'lucide-react';
import { useBlogs } from '../context/BlogContext';

export const Navbar = ({ isMobileMenuOpen, onToggleMobileMenu }) => {
  const { apiOnline, isLoading, loadBlogs } = useBlogs();

  return (
    <header className="navbar">
      <div className="nav-left-group">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link to="/blogs" className="nav-brand">
          <div className="brand-icon">
            <Feather size={20} strokeWidth={2.4} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title">InkFlow Pro</span>
            <span className="brand-sub">CRUD Blog Studio</span>
          </div>
        </Link>
      </div>

      {/* Desktop Navigation */}
      <nav className="nav-links" aria-label="Primary Navigation">
        <NavLink
          to="/blogs"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <BookOpen size={17} />
          <span>All Blogs</span>
        </NavLink>

        <NavLink
          to="/create"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <PenSquare size={17} />
          <span>Write Blog</span>
        </NavLink>
      </nav>

      {/* Right Section: Live JSON Server API Status & Quick Publish */}
      <div className="nav-right-actions">
        <button
          type="button"
          onClick={() => loadBlogs()}
          className={`api-status-pill ${
            apiOnline === true ? 'online' : apiOnline === false ? 'offline' : 'checking'
          }`}
          title="JSON Server REST API status (click to refresh)"
        >
          {isLoading ? (
            <RefreshCw size={13} className="spin-icon" />
          ) : apiOnline === false ? (
            <WifiOff size={13} />
          ) : (
            <Wifi size={13} />
          )}
          <span className="api-status-text">
            {isLoading
              ? 'Syncing...'
              : apiOnline === false
                ? 'API Offline'
                : 'JSON Server'}
          </span>
        </button>

        <Link to="/create" className="btn btn-primary btn-sm nav-publish-btn">
          <PenSquare size={14} />
          <span>New Post</span>
        </Link>
      </div>
    </header>
  );
};
