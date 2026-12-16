import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  UserCheck,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileBarChart2,
  Activity,
  Menu,
  X
} from 'lucide-react';
import { selectBelowThresholdStudents } from '../store/selectors/attendanceSelectors';
import { getMonitorSnapshot, subscribeMonitor } from '../store/middleware/actionMonitor';
import { ReduxMonitorModal } from './ReduxMonitorModal';

export const Navbar = ({ isMobileMenuOpen, onToggleMobileMenu }) => {
  const belowThresholdCount = useSelector(selectBelowThresholdStudents).length;
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [totalActions, setTotalActions] = useState(() => getMonitorSnapshot().stats.total);

  useEffect(() => subscribeMonitor((s) => setTotalActions(s.stats.total)), []);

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

          <Link to="/dashboard" className="nav-brand">
            <div className="brand-icon">
              <UserCheck size={20} strokeWidth={2.4} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-title">AttendFlow Pro</span>
              <span className="brand-sub">Redux Attendance System</span>
            </div>
          </Link>
        </div>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/students" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Users size={16} />
            <span>Students</span>
          </NavLink>

          <NavLink to="/mark-attendance" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <ClipboardCheck size={16} />
            <span>Mark Attendance</span>
          </NavLink>

          <NavLink to="/reports" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <FileBarChart2 size={16} />
            <span>Reports</span>
            {belowThresholdCount > 0 && (
              <span className="nav-alert-pill">{belowThresholdCount}</span>
            )}
          </NavLink>
        </nav>

        <div className="nav-right-actions">
          <button
            type="button"
            onClick={() => setMonitorOpen(true)}
            className="redux-pill-btn"
            title="Open live Redux Toolkit Middleware Action Monitor"
          >
            <Activity size={14} />
            <span className="redux-pill-label">Redux Monitor</span>
            <span className="redux-pill-count">{totalActions}</span>
          </button>
        </div>
      </header>

      <ReduxMonitorModal isOpen={monitorOpen} onClose={() => setMonitorOpen(false)} />
    </>
  );
};
