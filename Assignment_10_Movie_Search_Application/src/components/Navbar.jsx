import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Clapperboard, Search, Heart, Sparkles, Wifi, Menu, X } from 'lucide-react';
import { useMovies } from '../context/MovieContext';

export const Navbar = ({ isMobileMenuOpen, onToggleMobileMenu }) => {
  const { favorites, useDemoMode } = useMovies();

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

        <Link to="/search" className="nav-brand">
          <div className="brand-icon">
            <Clapperboard size={20} strokeWidth={2.3} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title">CineFlow Pro</span>
            <span className="brand-sub">OMDb Movie Explorer</span>
          </div>
        </Link>
      </div>

      {/* Primary Navigation */}
      <nav className="nav-links" aria-label="Primary Navigation">
        <NavLink
          to="/search"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Search size={16} />
          <span>Discover</span>
        </NavLink>

        <NavLink
          to="/favorites"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Heart size={16} />
          <span>Favorites</span>
          <span className="nav-badge-count">{favorites.length}</span>
        </NavLink>
      </nav>

      {/* Right Status Pill */}
      <div className="nav-right-actions">
        <span
          className={`omdb-mode-pill ${useDemoMode ? 'demo' : 'live'}`}
          title={
            useDemoMode
              ? 'Demo Mode active — add a free OMDb API key to query live IMDb data'
              : 'Connected to live OMDb REST API'
          }
        >
          {useDemoMode ? <Sparkles size={13} /> : <Wifi size={13} />}
          <span className="omdb-mode-text">
            {useDemoMode ? 'Demo Mode' : 'OMDb Live'}
          </span>
        </span>

        <Link to="/favorites" className="btn btn-secondary btn-sm nav-fav-shortcut">
          <Heart size={14} color="#fb7185" fill={favorites.length > 0 ? '#fb7185' : 'none'} />
          <span>{favorites.length}</span>
        </Link>
      </div>
    </header>
  );
};
