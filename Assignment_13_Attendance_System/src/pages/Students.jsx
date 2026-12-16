import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Users
} from 'lucide-react';
import {
  addStudent,
  updateStudent,
  deleteStudent,
  fetchStudentsAsync,
  selectStudentsStatus,
  selectStudentsError,
  clearStudentError
} from '../store/slices/studentsSlice';
import {
  selectFilters,
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetStudentFilters
} from '../store/slices/filtersSlice';
import { selectFilteredStudents } from '../store/selectors/studentSelectors';
import { selectAllAttendanceRecords } from '../store/selectors/attendanceSelectors';
import {
  DEPARTMENTS,
  SEMESTERS,
  SECTIONS,
  isCreditedStatus
} from '../utils/attendanceConfig';
import { Modal } from '../components/Modal';

const EMPTY_FORM = {
  id: '',
  name: '',
  department: 'BCA',
  semester: 5,
  section: 'A',
  email: ''
};

export const Students = () => {
  const dispatch = useDispatch();

  const filteredStudents = useSelector(selectFilteredStudents);
  const filters = useSelector(selectFilters);
  const status = useSelector(selectStudentsStatus);
  const error = useSelector(selectStudentsError);
  const allRecords = useSelector(selectAllAttendanceRecords);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErr, setFormErr] = useState('');
  const [deletingStudent, setDeletingStudent] = useState(null);

  // Per-student attendance percentage map across all recorded sessions
  const studentPctMap = useMemo(() => {
    const acc = {};
    allRecords.forEach((rec) => {
      if (!acc[rec.studentId]) acc[rec.studentId] = { total: 0, attended: 0 };
      acc[rec.studentId].total += 1;
      if (isCreditedStatus(rec.status)) acc[rec.studentId].attended += 1;
    });
    const out = {};
    Object.entries(acc).forEach(([id, v]) => {
      out[id] = {
        total: v.total,
        pct: v.total > 0 ? Math.round((v.attended / v.total) * 1000) / 10 : 0
      };
    });
    return out;
  }, [allRecords]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, id: `STU-${2420 + filteredStudents.length}` });
    setFormErr('');
    dispatch(clearStudentError());
    setFormOpen(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.id);
    setForm({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      section: student.section,
      email: student.email
    });
    setFormErr('');
    setFormOpen(true);
  };

  const handleSaveStudent = (e) => {
    e.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) {
      setFormErr('Student ID, Name, and Email are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormErr('Enter a valid email address.');
      return;
    }

    if (editingId) {
      dispatch(updateStudent({ originalId: editingId, data: form }));
    } else {
      dispatch(addStudent(form));
    }
    setFormOpen(false);
  };

  const hasFilters =
    Boolean(filters.studentSearch) ||
    filters.department !== 'All' ||
    filters.semester !== 'All' ||
    filters.section !== 'All';

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Student Roster</span>
            <span className="header-pill-badge">{filteredStudents.length} Shown</span>
          </h1>
          <p>
            Add, edit, delete, search by ID or name, and filter students by department, semester, or section.
          </p>
        </div>

        <div className="header-actions-wrap">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={status === 'loading'}
            onClick={() => dispatch(fetchStudentsAsync())}
            title="Re-sync student roster via createAsyncThunk"
          >
            {status === 'loading' ? (
              <Loader2 size={14} className="spin-icon" />
            ) : (
              <RefreshCw size={14} />
            )}
            <span>Sync Roster API</span>
          </button>

          <button type="button" onClick={openAddModal} className="btn btn-primary">
            <UserPlus size={16} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner error" role="alert">
          <AlertTriangle size={16} />
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => dispatch(clearStudentError())}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="filter-bar">
        <div className="filter-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search students by Student ID (e.g. STU-2401) or Name..."
            value={filters.studentSearch}
            onChange={(e) => dispatch(setStudentSearch(e.target.value))}
            aria-label="Search students by ID or name"
          />
          {filters.studentSearch && (
            <button
              type="button"
              className="search-clear-x"
              onClick={() => dispatch(setStudentSearch(''))}
            >
              &times;
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="select-wrapper">
            <select
              aria-label="Filter by department"
              value={filters.department}
              onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by semester"
              value={filters.semester}
              onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
            >
              <option value="All">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by section"
              value={filters.section}
              onChange={(e) => dispatch(setSectionFilter(e.target.value))}
            >
              <option value="All">All Sections</option>
              {SECTIONS.map((sec) => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => dispatch(resetStudentFilters())}
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Roster Table */}
      {status === 'loading' ? (
        <div className="loading-banner" role="status">
          <Loader2 size={18} className="spin-icon" color="#34d399" />
          <span>Fetching student roster via async thunk...</span>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Users size={28} /></div>
          <h3 className="empty-title">No Matching Students Found</h3>
          <p className="empty-desc">
            Try clearing active filters or add a new student record to the roster.
          </p>
          <button type="button" onClick={openAddModal} className="btn btn-primary btn-sm">
            <UserPlus size={14} />
            <span>Add Student</span>
          </button>
        </div>
      ) : (
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-scroll-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name &amp; Email</th>
                  <th>Department</th>
                  <th>Class</th>
                  <th>Attendance %</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((stu) => {
                  const att = studentPctMap[stu.id];
                  const isLow = att && att.total > 0 && att.pct < filters.threshold;

                  return (
                    <tr key={stu.id}>
                      <td>
                        <code className="student-id-chip">{stu.id}</code>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#ffffff' }}>{stu.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{stu.email}</div>
                      </td>
                      <td>{stu.department}</td>
                      <td>
                        <span className="class-chip">
                          Sem {stu.semester} &bull; Sec {stu.section}
                        </span>
                      </td>
                      <td>
                        {att && att.total > 0 ? (
                          <div className="pct-cell-wrap">
                            <strong style={{ color: isLow ? '#fb7185' : '#34d399' }}>
                              {att.pct}%
                            </strong>
                            <span className="pct-sub">({att.total} cls)</span>
                            {isLow && <span className="low-badge">Below {filters.threshold}%</span>}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No marks</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="icon-action-btn"
                            onClick={() => openEditModal(stu)}
                            title="Edit student"
                            aria-label={`Edit ${stu.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-action-btn danger"
                            onClick={() => setDeletingStudent(stu)}
                            title="Delete student"
                            aria-label={`Delete ${stu.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? `Edit Student (${editingId})` : 'Add New Student'}
        hideActions
      >
        <form onSubmit={handleSaveStudent} className="modal-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="stu-id" className="form-label">Student ID *</label>
              <input
                id="stu-id"
                type="text"
                className="form-control"
                value={form.id}
                disabled={Boolean(editingId)}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                placeholder="STU-2420"
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-name" className="form-label">Full Name *</label>
              <input
                id="stu-name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Sayan Sen"
              />
            </div>

            <div className="form-group col-span-2">
              <label htmlFor="stu-email" className="form-label">Email *</label>
              <input
                id="stu-email"
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="student@tiu.edu"
              />
            </div>

            <div className="form-group">
              <label htmlFor="stu-dept" className="form-label">Department</label>
              <select
                id="stu-dept"
                className="form-control"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              >
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="stu-sem" className="form-label">Semester</label>
              <select
                id="stu-sem"
                className="form-control"
                value={form.semester}
                onChange={(e) => setForm((p) => ({ ...p, semester: Number(e.target.value) }))}
              >
                {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>

            <div className="form-group col-span-2">
              <label htmlFor="stu-sec" className="form-label">Section</label>
              <select
                id="stu-sec"
                className="form-control"
                value={form.section}
                onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))}
              >
                {SECTIONS.map((sec) => <option key={sec} value={sec}>Section {sec}</option>)}
              </select>
            </div>
          </div>

          {formErr && <span className="form-error">{formErr}</span>}

          <div className="modal-actions" style={{ marginTop: '1rem' }}>
            <button type="button" onClick={() => setFormOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Student Confirmation */}
      <Modal
        isOpen={Boolean(deletingStudent)}
        onClose={() => setDeletingStudent(null)}
        onConfirm={() => deletingStudent && dispatch(deleteStudent(deletingStudent.id))}
        title="Delete Student Record?"
        message={
          deletingStudent
            ? `Delete ${deletingStudent.name} (${deletingStudent.id})? Associated attendance records will also be cleaned up via cross-slice extraReducers.`
            : ''
        }
        confirmText="Delete Student"
        isDanger
      />
    </div>
  );
};
