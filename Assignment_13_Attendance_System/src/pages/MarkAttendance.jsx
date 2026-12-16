import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Save,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Users
} from 'lucide-react';
import {
  selectFilters,
  setMarkingDate,
  setMarkingSemester,
  setMarkingSection,
  setMarkingSubject
} from '../store/slices/filtersSlice';
import { selectAllSubjects } from '../store/slices/subjectsSlice';
import { selectMarkingClassRoster } from '../store/selectors/studentSelectors';
import { selectRecordsByKey } from '../store/selectors/attendanceSelectors';
import {
  saveClassAttendanceAsync,
  clearAttendanceFeedback
} from '../store/slices/attendanceSlice';
import {
  ATTENDANCE_STATUSES,
  ATTENDANCE_STATUS_ORDER,
  SEMESTERS,
  SECTIONS,
  makeAttendanceKey
} from '../utils/attendanceConfig';
import { StatusPill } from '../components/StatusPill';

export const MarkAttendance = () => {
  const dispatch = useDispatch();

  const filters = useSelector(selectFilters);
  const subjects = useSelector(selectAllSubjects);
  const roster = useSelector(selectMarkingClassRoster);
  const recordsByKey = useSelector(selectRecordsByKey);
  const saveStatus = useSelector((state) => state.attendance.saveStatus);
  const saveError = useSelector((state) => state.attendance.saveError);
  const lastSaveNotice = useSelector((state) => state.attendance.lastSaveNotice);

  // Local draft map: { [studentId]: { status: 'P'|'A'|'L'|'PL'|'E', note: '' } }
  const [drafts, setDrafts] = useState({});
  const [simulateFailure, setSimulateFailure] = useState(false);

  // Determine how many records already exist for the selected (Date, Subject, Class)
  const existingSessionCount = useMemo(() => {
    return roster.filter((stu) =>
      Boolean(recordsByKey[makeAttendanceKey(filters.markingDate, filters.markingSubject, stu.id)])
    ).length;
  }, [roster, recordsByKey, filters.markingDate, filters.markingSubject]);

  // Synchronize draft statuses whenever Date, Subject, Semester, Section, or saved records change
  useEffect(() => {
    const next = {};
    roster.forEach((stu) => {
      const existing =
        recordsByKey[makeAttendanceKey(filters.markingDate, filters.markingSubject, stu.id)];
      next[stu.id] = {
        status: existing ? existing.status : 'P',
        note: existing ? existing.note || '' : ''
      };
    });
    setDrafts(next);
  }, [roster, recordsByKey, filters.markingDate, filters.markingSubject]);

  useEffect(() => {
    return () => {
      dispatch(clearAttendanceFeedback());
    };
  }, [dispatch]);

  const setStudentStatus = (studentId, statusCode) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || { note: '' }), status: statusCode }
    }));
  };

  const setStudentNote = (studentId, note) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: { ...(prev[studentId] || { status: 'P' }), note }
    }));
  };

  const markAllAs = (statusCode) => {
    const next = {};
    roster.forEach((stu) => {
      next[stu.id] = { ...(drafts[stu.id] || { note: '' }), status: statusCode };
    });
    setDrafts(next);
  };

  const handleSaveClassSheet = () => {
    const entries = roster.map((stu) => ({
      studentId: stu.id,
      status: drafts[stu.id]?.status || 'P',
      note: drafts[stu.id]?.note || ''
    }));

    dispatch(
      saveClassAttendanceAsync({
        date: filters.markingDate,
        subjectCode: filters.markingSubject,
        entries,
        simulateFailure
      })
    );
  };

  // Live preview counts for current draft
  const draftCounts = useMemo(() => {
    const c = { P: 0, A: 0, L: 0, PL: 0, E: 0 };
    Object.values(drafts).forEach((d) => {
      if (c[d.status] !== undefined) c[d.status] += 1;
    });
    return c;
  }, [drafts]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Mark &amp; Update Attendance</span>
            <span className="header-pill-badge">Duplicate Protected</span>
          </h1>
          <p>
            Select Date, Subject, Semester, and Section to display registered students and save attendance centrally via Redux Toolkit.
          </p>
        </div>
      </div>

      {/* Session Selector Panel */}
      <div className="filter-bar">
        <div className="session-selectors-grid">
          <div className="form-group">
            <label htmlFor="mark-date" className="form-label">Class Date</label>
            <input
              id="mark-date"
              type="date"
              className="form-control"
              value={filters.markingDate}
              onChange={(e) => dispatch(setMarkingDate(e.target.value))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="mark-subject" className="form-label">Subject</label>
            <select
              id="mark-subject"
              className="form-control"
              value={filters.markingSubject}
              onChange={(e) => dispatch(setMarkingSubject(e.target.value))}
            >
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mark-sem" className="form-label">Semester</label>
            <select
              id="mark-sem"
              className="form-control"
              value={filters.markingSemester}
              onChange={(e) => dispatch(setMarkingSemester(Number(e.target.value)))}
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mark-sec" className="form-label">Section</label>
            <select
              id="mark-sec"
              className="form-control"
              value={filters.markingSection}
              onChange={(e) => dispatch(setMarkingSection(e.target.value))}
            >
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Duplicate Prevention Info Strip */}
      {existingSessionCount > 0 && (
        <div className="alert-banner info">
          <ShieldCheck size={16} color="#38bdf8" />
          <span>
            <strong>Update Mode Active:</strong> {existingSessionCount} of {roster.length} students already have attendance saved for{' '}
            <strong>{filters.markingSubject}</strong> on <strong>{filters.markingDate}</strong>. Saving updates existing entries in-place and prevents duplicates.
          </span>
        </div>
      )}

      {/* Async Feedback Alerts */}
      {saveError && (
        <div className="alert-banner error" role="alert">
          <AlertTriangle size={16} />
          <span>{saveError}</span>
        </div>
      )}

      {lastSaveNotice && saveStatus === 'succeeded' && (
        <div className="alert-banner success" role="status">
          <CheckCircle2 size={16} />
          <span>{lastSaveNotice}</span>
        </div>
      )}

      {/* Roster Marking Card */}
      {roster.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Users size={28} /></div>
          <h3 className="empty-title">
            No Students Registered in Semester {filters.markingSemester}, Section {filters.markingSection}
          </h3>
          <p className="empty-desc">
            Switch Semester / Section above (e.g., Semester 5 Section A or B, Semester 3 Section A) or register students in the Students tab.
          </p>
        </div>
      ) : (
        <div className="section-card">
          <div className="marking-toolbar">
            <div className="marking-summary-pills">
              <span className="class-chip">
                {roster.length} Registered Students
              </span>
              {ATTENDANCE_STATUS_ORDER.map((code) => (
                <span key={code} className="draft-count-pill">
                  <StatusPill code={code} compact /> <strong>{draftCounts[code]}</strong>
                </span>
              ))}
            </div>

            <div className="marking-bulk-btns">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => markAllAs('P')}>
                Mark All Present (P)
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => markAllAs('A')}>
                Mark All Absent (A)
              </button>
            </div>
          </div>

          <div className="marking-rows-list">
            {roster.map((stu) => {
              const current = drafts[stu.id] || { status: 'P', note: '' };
              const savedRec =
                recordsByKey[makeAttendanceKey(filters.markingDate, filters.markingSubject, stu.id)];

              return (
                <div key={stu.id} className="marking-student-row">
                  <div className="marking-student-info">
                    <div className="marking-name-line">
                      <code className="student-id-chip">{stu.id}</code>
                      <strong>{stu.name}</strong>
                      {savedRec && <span className="saved-tag">Saved: {savedRec.status}</span>}
                    </div>
                    <div className="marking-sub-line">
                      {stu.department} &bull; {stu.email}
                    </div>
                  </div>

                  {/* Status Buttons: P, A, PL, E, L */}
                  <div className="status-btn-group" role="radiogroup" aria-label={`Attendance status for ${stu.name}`}>
                    {['P', 'A', 'PL', 'E', 'L'].map((code) => {
                      const meta = ATTENDANCE_STATUSES[code];
                      const active = current.status === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setStudentStatus(stu.id, code)}
                          className={`status-choice-btn ${active ? 'active' : ''}`}
                          style={
                            active
                              ? {
                                  backgroundColor: `rgba(${meta.rgb}, 0.24)`,
                                  borderColor: meta.color,
                                  color: meta.color
                                }
                              : undefined
                          }
                          title={meta.shortLabel}
                          aria-pressed={active}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    className="form-control note-input"
                    placeholder="Optional remark..."
                    value={current.note}
                    onChange={(e) => setStudentNote(stu.id, e.target.value)}
                    aria-label={`Remark for ${stu.name}`}
                  />
                </div>
              );
            })}
          </div>

          <div className="marking-save-footer">
            <label className="simulate-error-row">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
              />
              <span>Simulate async API failure (test rejected thunk state)</span>
            </label>

            <button
              type="button"
              onClick={handleSaveClassSheet}
              disabled={saveStatus === 'loading'}
              className="btn btn-primary"
            >
              {saveStatus === 'loading' ? (
                <>
                  <Loader2 size={16} className="spin-icon" />
                  <span>Saving to Redux Store...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>
                    {existingSessionCount > 0 ? 'Update Class Attendance' : 'Save Class Attendance'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
