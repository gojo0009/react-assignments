import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, RotateCcw, Trash2, Calendar } from 'lucide-react';
import { selectAllStudents } from '../store/slices/studentsSlice';
import { selectAllSubjects } from '../store/slices/subjectsSlice';
import {
  selectFilters,
  setReportMode,
  setReportStudentId,
  setReportSubject,
  setReportSemester,
  setReportStartDate,
  setReportEndDate,
  setReportMonth,
  setThreshold,
  resetReportFilters
} from '../store/slices/filtersSlice';
import {
  selectFilteredAttendanceRecords,
  selectStudentAttendanceSummaries,
  selectSubjectAttendanceSummaries,
  selectDailyAttendanceSummaries,
  selectMonthlyAttendanceSummaries
} from '../store/selectors/attendanceSelectors';
import {
  upsertAttendanceRecord,
  deleteAttendanceRecord
} from '../store/slices/attendanceSlice';
import { SEMESTERS, ATTENDANCE_STATUS_ORDER } from '../utils/attendanceConfig';
import {
  exportStudentSummaryCSV,
  exportDetailedAttendanceCSV,
  exportPeriodReportCSV
} from '../utils/csvExport';
import { StatusPill } from '../components/StatusPill';
import { SubjectAttendanceBarChart } from '../components/charts/SubjectAttendanceBarChart';
import { AttendanceTrendLineChart } from '../components/charts/AttendanceTrendLineChart';

export const Reports = () => {
  const dispatch = useDispatch();

  const students = useSelector(selectAllStudents);
  const subjects = useSelector(selectAllSubjects);
  const filters = useSelector(selectFilters);

  const filteredRecords = useSelector(selectFilteredAttendanceRecords);
  const studentSummaries = useSelector(selectStudentAttendanceSummaries);
  const subjectSummaries = useSelector(selectSubjectAttendanceSummaries);
  const dailySummaries = useSelector(selectDailyAttendanceSummaries);
  const monthlySummaries = useSelector(selectMonthlyAttendanceSummaries);

  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'subjects' | 'period' | 'logs'

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.code, s])), [subjects]);

  const availableMonths = useMemo(() => {
    const set = new Set(monthlySummaries.map((m) => m.monthKey));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [monthlySummaries]);

  const activePeriodData =
    filters.reportMode === 'monthly' ? monthlySummaries : dailySummaries;

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Attendance Reports &amp; CSV Export</span>
            <span className="header-pill-badge">
              {filters.reportMode === 'monthly' ? 'Monthly Report' : 'Daily Report'}
            </span>
          </h1>
          <p>
            Filter daily &amp; monthly attendance by student, subject, semester, and date range — visualize percentages and export CSV.
          </p>
        </div>

        <div className="header-actions-wrap">
          <div className="segmented-toggle" role="group" aria-label="Report granularity">
            <button
              type="button"
              className={`seg-btn ${filters.reportMode === 'daily' ? 'active' : ''}`}
              onClick={() => dispatch(setReportMode('daily'))}
            >
              Daily Report
            </button>
            <button
              type="button"
              className={`seg-btn ${filters.reportMode === 'monthly' ? 'active' : ''}`}
              onClick={() => dispatch(setReportMode('monthly'))}
            >
              Monthly Report
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => exportStudentSummaryCSV(studentSummaries, filters.threshold)}
          >
            <Download size={14} />
            <span>Export Summary CSV</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => exportDetailedAttendanceCSV(filteredRecords, students, subjects)}
          >
            <Download size={14} />
            <span>Export Detailed CSV</span>
          </button>
        </div>
      </div>

      {/* Report Filter Panel */}
      <div className="filter-bar">
        <div className="report-filters-grid">
          <div className="form-group">
            <label htmlFor="rep-stu" className="form-label">Student</label>
            <select
              id="rep-stu"
              className="form-control"
              value={filters.reportStudentId}
              onChange={(e) => dispatch(setReportStudentId(e.target.value))}
            >
              <option value="All">All Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="rep-sub" className="form-label">Subject</label>
            <select
              id="rep-sub"
              className="form-control"
              value={filters.reportSubject}
              onChange={(e) => dispatch(setReportSubject(e.target.value))}
            >
              <option value="All">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="rep-sem" className="form-label">Semester</label>
            <select
              id="rep-sem"
              className="form-control"
              value={filters.reportSemester}
              onChange={(e) => dispatch(setReportSemester(e.target.value))}
            >
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          {filters.reportMode === 'monthly' && !filters.reportStartDate && !filters.reportEndDate ? (
            <div className="form-group">
              <label htmlFor="rep-month" className="form-label">Month</label>
              <select
                id="rep-month"
                className="form-control"
                value={filters.reportMonth}
                onChange={(e) => dispatch(setReportMonth(e.target.value))}
              >
                <option value="All">All Months</option>
                {availableMonths.map((mk) => (
                  <option key={mk} value={mk}>{mk}</option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="form-group">
            <label htmlFor="rep-start" className="form-label">Start Date</label>
            <input
              id="rep-start"
              type="date"
              className="form-control"
              value={filters.reportStartDate}
              onChange={(e) => dispatch(setReportStartDate(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="rep-end" className="form-label">End Date</label>
            <input
              id="rep-end"
              type="date"
              className="form-control"
              value={filters.reportEndDate}
              onChange={(e) => dispatch(setReportEndDate(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="rep-thresh" className="form-label">Min Threshold (%)</label>
            <input
              id="rep-thresh"
              type="number"
              min="10"
              max="95"
              className="form-control"
              value={filters.threshold}
              onChange={(e) => dispatch(setThreshold(Number(e.target.value)))}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => dispatch(resetReportFilters())}
          >
            <RotateCcw size={13} />
            <span>Reset Report Filters</span>
          </button>
        </div>
      </div>

      {/* Filtered Charts */}
      <div className="charts-grid-two">
        <AttendanceTrendLineChart
          data={
            filters.reportMode === 'monthly'
              ? [...monthlySummaries].reverse()
              : dailySummaries
          }
          mode={filters.reportMode}
          threshold={filters.threshold}
        />
        <SubjectAttendanceBarChart data={subjectSummaries} threshold={filters.threshold} />
      </div>

      {/* Report Tabs */}
      <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="report-tabs-header">
          <div className="report-tabs-row" role="tablist">
            {[
              { id: 'students', label: `By Student (${studentSummaries.length})` },
              { id: 'subjects', label: `By Subject (${subjectSummaries.length})` },
              {
                id: 'period',
                label:
                  filters.reportMode === 'monthly'
                    ? `Monthly Summary (${monthlySummaries.length})`
                    : `By Date (${dailySummaries.length})`
              },
              { id: 'logs', label: `Detailed Records (${filteredRecords.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`report-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'period' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => exportPeriodReportCSV(activePeriodData, filters.reportMode)}
            >
              <Download size={13} />
              <span>Export {filters.reportMode === 'monthly' ? 'Monthly' : 'Daily'} CSV</span>
            </button>
          )}
        </div>

        {/* Tab 1: Student Summary */}
        {activeTab === 'students' && (
          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Total</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL</th>
                  <th>E</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {studentSummaries.map((row) => (
                  <tr key={row.student.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <code className="student-id-chip">{row.student.id}</code>
                        <strong>{row.student.name}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="class-chip">
                        Sem {row.student.semester} &bull; Sec {row.student.section}
                      </span>
                    </td>
                    <td className="mono">{row.total}</td>
                    <td className="mono" style={{ color: '#34d399' }}>{row.P}</td>
                    <td className="mono" style={{ color: '#fb7185' }}>{row.A}</td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{row.L}</td>
                    <td className="mono" style={{ color: '#c4b5fd' }}>{row.PL}</td>
                    <td className="mono" style={{ color: '#38bdf8' }}>{row.E}</td>
                    <td>
                      <div className="pct-cell-wrap">
                        <strong style={{ color: row.isBelowThreshold ? '#fb7185' : '#34d399' }}>
                          {row.total > 0 ? `${row.percentage}%` : '—'}
                        </strong>
                        {row.isBelowThreshold && (
                          <span className="low-badge">Below {filters.threshold}%</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Subject Summary */}
        {activeTab === 'subjects' && (
          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Department</th>
                  <th>Total Marks</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL</th>
                  <th>E</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {subjectSummaries.map((sub) => (
                  <tr key={sub.code}>
                    <td>
                      <code className="student-id-chip">{sub.code}</code>{' '}
                      <strong>{sub.name}</strong>
                    </td>
                    <td>{sub.subject.department} (Sem {sub.subject.semester})</td>
                    <td className="mono">{sub.total}</td>
                    <td className="mono" style={{ color: '#34d399' }}>{sub.P}</td>
                    <td className="mono" style={{ color: '#fb7185' }}>{sub.A}</td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{sub.L}</td>
                    <td className="mono" style={{ color: '#c4b5fd' }}>{sub.PL}</td>
                    <td className="mono" style={{ color: '#38bdf8' }}>{sub.E}</td>
                    <td>
                      <strong
                        style={{
                          color: sub.percentage < filters.threshold ? '#fb7185' : '#34d399'
                        }}
                      >
                        {sub.percentage}%
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Daily or Monthly Summary */}
        {activeTab === 'period' && (
          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{filters.reportMode === 'monthly' ? 'Month' : 'Date'}</th>
                  <th>Total Marks</th>
                  <th>P</th>
                  <th>A</th>
                  <th>L</th>
                  <th>PL</th>
                  <th>E</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {activePeriodData.map((row) => (
                  <tr key={row.monthKey || row.date}>
                    <td style={{ fontWeight: 700 }}>
                      <Calendar size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                      {row.monthLabel || row.date}
                    </td>
                    <td className="mono">{row.total}</td>
                    <td className="mono" style={{ color: '#34d399' }}>{row.P}</td>
                    <td className="mono" style={{ color: '#fb7185' }}>{row.A}</td>
                    <td className="mono" style={{ color: '#fbbf24' }}>{row.L}</td>
                    <td className="mono" style={{ color: '#c4b5fd' }}>{row.PL}</td>
                    <td className="mono" style={{ color: '#38bdf8' }}>{row.E}</td>
                    <td>
                      <strong
                        style={{
                          color: row.percentage < filters.threshold ? '#fb7185' : '#34d399'
                        }}
                      >
                        {row.percentage}%
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Detailed Records with Inline Status Update & Delete */}
        {activeTab === 'logs' && (
          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Student</th>
                  <th>Status</th>
                  <th>Quick Update</th>
                  <th style={{ textAlign: 'right' }}>Remove</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.slice(0, 80).map((rec) => {
                  const stu = studentMap.get(rec.studentId);
                  const sub = subjectMap.get(rec.subjectCode);
                  return (
                    <tr key={rec.key}>
                      <td className="mono">{rec.date}</td>
                      <td>
                        <code className="student-id-chip">{rec.subjectCode}</code>{' '}
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {sub?.name}
                        </span>
                      </td>
                      <td>
                        <strong>{stu?.name || rec.studentId}</strong>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          ({rec.studentId})
                        </span>
                      </td>
                      <td>
                        <StatusPill code={rec.status} />
                      </td>
                      <td>
                        <select
                          aria-label={`Update status for ${rec.studentId} on ${rec.date}`}
                          className="inline-status-select"
                          value={rec.status}
                          onChange={(e) =>
                            dispatch(
                              upsertAttendanceRecord({
                                date: rec.date,
                                subjectCode: rec.subjectCode,
                                studentId: rec.studentId,
                                status: e.target.value,
                                note: rec.note
                              })
                            )
                          }
                        >
                          {ATTENDANCE_STATUS_ORDER.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="icon-action-btn danger"
                          onClick={() => dispatch(deleteAttendanceRecord(rec.key))}
                          title="Delete attendance record"
                          aria-label="Delete attendance record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
