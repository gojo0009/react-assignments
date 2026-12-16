import React from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  FileBarChart2,
  AlertTriangle,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';
import { selectAllStudents, fetchStudentsAsync } from '../store/slices/studentsSlice';
import { resetAttendanceData } from '../store/slices/attendanceSlice';
import { selectFilters, setThreshold } from '../store/slices/filtersSlice';
import { selectBelowThresholdStudents, selectAllAttendanceRecords } from '../store/selectors/attendanceSelectors';
import { ATTENDANCE_STATUSES, ATTENDANCE_STATUS_ORDER } from '../utils/attendanceConfig';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile = () => {} }) => {
  const dispatch = useDispatch();
  const studentCount = useSelector(selectAllStudents).length;
  const recordsCount = useSelector(selectAllAttendanceRecords).length;
  const filters = useSelector(selectFilters);
  const lowAttendance = useSelector(selectBelowThresholdStudents);

  return (
    <>
      {isMobileOpen && (
        <div className="sidebar-mobile-backdrop" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div>
          <div className="sidebar-heading">Navigation</div>
          <div className="sidebar-menu">
            <NavLink to="/dashboard" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <div className="sidebar-link-left">
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </div>
            </NavLink>

            <NavLink to="/students" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <div className="sidebar-link-left">
                <Users size={16} />
                <span>Student Roster</span>
              </div>
              <span className="sidebar-count">{studentCount}</span>
            </NavLink>

            <NavLink to="/mark-attendance" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <div className="sidebar-link-left">
                <ClipboardCheck size={16} />
                <span>Mark Attendance</span>
              </div>
            </NavLink>

            <NavLink to="/reports" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <div className="sidebar-link-left">
                <FileBarChart2 size={16} />
                <span>Reports &amp; CSV</span>
              </div>
              <span className="sidebar-count">{recordsCount}</span>
            </NavLink>
          </div>
        </div>

        {/* Configurable Low-Attendance Threshold Widget */}
        <div className="sidebar-threshold-card">
          <div className="threshold-top">
            <span className="threshold-label">
              <SlidersHorizontal size={14} color="#fbbf24" />
              <span>Alert Threshold</span>
            </span>
            <strong className="threshold-value">{filters.threshold}%</strong>
          </div>

          <input
            type="range"
            min="20"
            max="90"
            step="5"
            value={filters.threshold}
            onChange={(e) => dispatch(setThreshold(Number(e.target.value)))}
            className="threshold-slider"
            aria-label="Configurable minimum attendance threshold"
          />

          <div className="threshold-alert-row">
            <AlertTriangle size={13} color={lowAttendance.length > 0 ? '#fb7185' : '#34d399'} />
            <span>
              {lowAttendance.length}{' '}
              {lowAttendance.length === 1 ? 'student' : 'students'} below {filters.threshold}%
            </span>
          </div>
        </div>

        {/* Status Codes Legend */}
        <div>
          <div className="sidebar-heading">Attendance Codes</div>
          <div className="sidebar-codes-list">
            {ATTENDANCE_STATUS_ORDER.map((code) => {
              const meta = ATTENDANCE_STATUSES[code];
              return (
                <div key={code} className="sidebar-code-item">
                  <span className="code-badge" style={{ color: meta.color, background: `rgba(${meta.rgb}, 0.16)` }}>
                    {meta.code}
                  </span>
                  <span>{meta.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sidebar-footer-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={() => {
              dispatch(fetchStudentsAsync());
              dispatch(resetAttendanceData());
              onCloseMobile();
            }}
          >
            <RotateCcw size={13} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>
    </>
  );
};
