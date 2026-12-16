import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag,
  ShoppingCart,
  Package,
  Activity,
  LogIn,
  LogOut,
  User,
  Menu,
  X
} from 'lucide-react';
import { selectCartItemCount, selectCurrency } from '../store/selectors/cartSelectors';
import { setCurrencyPreference } from '../store/slices/cartSlice';
import { selectAuth, logout } from '../store/slices/authSlice';
import { selectOrderHistory } from '../store/slices/ordersSlice';
import { getTelemetrySnapshot, subscribeTelemetry } from '../store/middleware/actionTelemetry';
import { CURRENCIES } from '../utils/currency';
import { ReduxInspectorModal } from './ReduxInspectorModal';

export const Navbar = ({ isMobileMenuOpen, onToggleMobileMenu }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartCount = useSelector(selectCartItemCount);
  const currency = useSelector(selectCurrency);
  const { isAuthenticated, user } = useSelector(selectAuth);
  const ordersCount = useSelector(selectOrderHistory).length;

  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [actionTotal, setActionTotal] = useState(() => getTelemetrySnapshot().stats.total);

  useEffect(() => {
    return subscribeTelemetry((snap) => setActionTotal(snap.stats.total));
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/shop');
  };

  return (
    <>
      <header className="navbar">
        <div className="nav-left-group">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link to="/shop" className="nav-brand">
            <div className="brand-icon">
              <ShoppingBag size={20} strokeWidth={2.4} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">StoreFlow Pro</span>
              <span className="brand-sub">Redux Toolkit Commerce</span>
            </div>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink
            to="/shop"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <ShoppingBag size={16} />
            <span>Shop</span>
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={16} />
            <span>Cart</span>
            <span className="nav-count-pill">{cartCount}</span>
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Package size={16} />
            <span>Orders</span>
            {ordersCount > 0 && <span className="nav-count-pill green">{ordersCount}</span>}
          </NavLink>
        </nav>

        {/* Right Controls */}
        <div className="nav-right-actions">
          <select
            aria-label="Currency preference"
            value={currency}
            onChange={(e) => dispatch(setCurrencyPreference(e.target.value))}
            className="currency-select"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setInspectorOpen(true)}
            className="redux-pill-btn"
            title="Inspect Redux Toolkit dispatched actions & async telemetry"
          >
            <Activity size={14} />
            <span className="redux-pill-label">Redux Log</span>
            <span className="redux-pill-count">{actionTotal}</span>
          </button>

          {isAuthenticated ? (
            <div className="nav-auth-group">
              <div className="user-capsule" title={user?.email}>
                <div className="user-avatar-dot">
                  <User size={13} />
                </div>
                <span className="user-capsule-name">{user?.name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Sign out"
              >
                <LogOut size={14} />
                <span className="auth-btn-text">Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              <LogIn size={14} />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </header>

      <ReduxInspectorModal isOpen={inspectorOpen} onClose={() => setInspectorOpen(false)} />
    </>
  );
};
