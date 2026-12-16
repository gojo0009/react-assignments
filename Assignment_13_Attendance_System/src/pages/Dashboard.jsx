import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  AlertTriangle,
  ClipboardCheck,
  Download,
  ArrowRight,
  SlidersHorizontal
} from 'lucide-react';
import {
  selectOverallKpis,
  selectBelowThresholdStudents,
  selectSubjectAttendanceSummaries,
  selectDailyAttendanceSummaries,
  selectStudentAttendanceSummaries
} from '../store/selectors/attendanceSelectors';
import { selectFilters, setThreshold } from '../store/slices/filtersSlice';
import { exportStudentSummaryCSV } from '../utils/csvExport';
import { SubjectAttendanceBarChart } from '../components/charts/SubjectAttendanceBarChart';
import { StatusDonutChart } from '../components/charts/StatusDonutChart';
import { AttendanceTrendLineChart } from '../components/charts/AttendanceTrendLineChart';

export const Dashboard = () => {
  const dispatch = useDispatch();
  const kpis = useSelector(selectOverallKpis);
  const filters = useSelector(selectFilters);
  const belowThreshold = useSelector(selectBelowThresholdStudents);
  const subjectSummaries = useSelector(selectSubjectAttendanceSummaries);
  const dailySummaries = useSelector(selectDailyAttendanceSummaries);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Attendance Dashboard</span>
            <span className="header-pill-badge">Redux Toolkit</span>
          </h1>
          <p>
            Executive overview of student attendance, subject compliance, daily trends, and low-attendance alerts.
          </p>
        </div>

        <div className="header-actions-wrap">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => exportStudentSummaryCSV(studentSummaries, filters.threshold)}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <Link to="/mark-attendance" className="btn btn-primary">
            <ClipboardCheck size={16} />
            <span>Mark Attendance</span>
          </Link>
        </div>
      </div>

      {/* 4 Core KPI Cards: Total Students, Present, Absent, Late */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}>
          <div className="stat-header">
            <span className="stat-title">Total Students</span>
            <div className="stat-icon-box" style={{ background: 'rgba(99, 102, 241, 0.16)', color: '#a5b4fc' }}>
              <Users size={19} />
            </div>
          </div>
          <div className="stat-value">{kpis.totalStudents}</div>
          <div className="stat-subtext">
            {kpis.overallPercentage}% overall attendance ({kpis.totalRecords} marks)
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #10b981, #34d399)' }}>
          <div className="stat-header">
            <span className="stat-title">Present Marks (P)</span>
            <div className="stat-icon-box" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#34d399' }}>
              <UserCheck size={19} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#34d399' }}>{kpis.present}</div>
          <div className="stat-subtext">
            + {kpis.placed} Placed (PL) &bull; {kpis.official} Official (E)
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f43f5e, #fb7185)' }}>
          <div className="stat-header">
            <span className="stat-title">Absent Marks (A)</span>
            <div className="stat-icon-box" style={{ background: 'rgba(244, 63, 94, 0.16)', color: '#fb7185' }}>
              <UserX size={19} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#fb7185' }}>{kpis.absent}</div>
          <div className="stat-subtext">
            {kpis.totalRecords > 0 ? Math.round((kpis.absent / kpis.totalRecords) * 100) : 0}% absence rate across sessions
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f59e0b, #fbbf24)' }}>
          <div className="stat-header">
            <span className="stat-title">Late Marks (L)</span>
            <div className="stat-icon-box" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24' }}>
              <Clock size={19} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#fbbf24' }}>{kpis.late}</div>
          <div className="stat-subtext">
            Latest session ({kpis.latestDate || '—'}): {kpis.latestSession.L} late
          </div>
        </div>
      </div>

      {/* Configurable Low-Attendance Threshold Alert Panel */}
      <section className={`threshold-alert-panel ${belowThreshold.length > 0 ? 'has-alerts' : 'all-clear'}`}>
        <div className="threshold-panel-header">
          <div className="threshold-panel-title-wrap">
            <AlertTriangle size={19} color={belowThreshold.length > 0 ? '#fb7185' : '#34d399'} />
            <div>
              <h2 className="section-title" style={{ fontSize: '1.08rem' }}>
                Low Attendance Alert (Below {filters.threshold}% Threshold)
              </h2>
              <p className="section-subtitle">
                {belowThreshold.length > 0
                  ? `${belowThreshold.length} student${belowThreshold.length === 1 ? '' : 's'} currently below the ${filters.threshold}% minimum threshold.`
                  : `All tracked students meet or exceed the ${filters.threshold}% attendance threshold.`}
              </p>
            </div>
          </div>

          <div className="threshold-inline-control">
            <SlidersHorizontal size={14} color="#fbbf24" />
            <label htmlFor="dash-threshold">Threshold:</label>
            <input
              id="dash-threshold"
              type="number"
              min="10"
              max="95"
              value={filters.threshold}
              onChange={(e) => dispatch(setThreshold(Number(e.target.value)))}
              className="threshold-num-input"
            />
            <span>%</span>
          </div>
        </div>

        {belowThreshold.length > 0 && (
          <div className="alert-students-grid">
            {belowThreshold.map((item) => (
              <div key={item.student.id} className="alert-student-card">
                <div className="alert-student-top">
                  <div>
                    <span className="student-id-chip">{item.student.id}</span>
                    <strong className="alert-student-name">{item.student.name}</strong>
                    <div className="alert-student-meta">
                      {item.student.department} &bull; Sem {item.student.semester} &bull; Sec {item.student.section}
                    </div>
                  </div>
                  <div className="alert-pct-box">
                    <strong>{item.percentage}%</strong>
                    <span>-{item.deficit}%</span>
                  </div>
                </div>
                <div className="mini-bar-track">
                  <div className="mini-bar-fill danger" style={{ width: `${item.percentage}%` }} />
                </div>
                <div className="alert-student-counts">
                  Attended {item.attended}/{item.total} &bull; P:{item.P} A:{item.A} L:{item.L} PL:{item.PL} E:{item.E}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Visual Charts Row */}
      <div className="charts-grid-two">
        <SubjectAttendanceBarChart data={subjectSummaries} threshold={filters.threshold} />
        <StatusDonutChart kpis={kpis} />
      </div>

      {/* Daily Trend Line Chart */}
      <AttendanceTrendLineChart
        data={dailySummaries}
        mode="daily"
        threshold={filters.threshold}
      />

      {/* Quick Navigation Footer */}
      <div className="quick-links-bar">
        <Link to="/students" className="btn btn-secondary btn-sm">
          <span>Manage Student Roster ({kpis.totalStudents})</span>
          <ArrowRight size={14} />
        </Link>
        <Link to="/reports" className="btn btn-secondary btn-sm">
          <span>Open Detailed Daily &amp; Monthly Reports</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};
