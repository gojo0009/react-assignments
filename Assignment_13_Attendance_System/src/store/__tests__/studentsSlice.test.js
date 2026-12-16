import { describe, it, expect } from 'vitest';
import { createAppStore } from '../index';
import {
  addStudent,
  updateStudent,
  deleteStudent,
  fetchStudentsAsync,
  selectAllStudents
} from '../slices/studentsSlice';
import {
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetStudentFilters
} from '../slices/filtersSlice';
import { selectFilteredStudents } from '../selectors/studentSelectors';

describe('studentsSlice reducers, search/filters & fetchStudentsAsync', () => {
  it('adds, edits, prevents duplicate IDs, and deletes student records', () => {
    const store = createAppStore();
    const initialCount = selectAllStudents(store.getState()).length;

    store.dispatch(
      addStudent({
        id: 'STU-9999',
        name: 'Test Scholar',
        department: 'BCA',
        semester: 5,
        section: 'A',
        email: 'scholar@tiu.edu'
      })
    );
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount + 1);

    // Duplicate ID rejected
    store.dispatch(
      addStudent({
        id: 'STU-9999',
        name: 'Duplicate Scholar',
        department: 'BCA',
        semester: 5,
        section: 'A',
        email: 'dup@tiu.edu'
      })
    );
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount + 1);
    expect(store.getState().students.error).toMatch(/already exists/i);

    // Edit student
    store.dispatch(
      updateStudent({
        originalId: 'STU-9999',
        data: {
          name: 'Test Scholar Updated',
          department: 'Computer Science',
          semester: 6,
          section: 'B',
          email: 'scholar.updated@tiu.edu'
        }
      })
    );
    const updated = selectAllStudents(store.getState()).find((s) => s.id === 'STU-9999');
    expect(updated?.name).toBe('Test Scholar Updated');
    expect(updated?.department).toBe('Computer Science');

    // Delete student
    store.dispatch(deleteStudent('STU-9999'));
    expect(selectAllStudents(store.getState())).toHaveLength(initialCount);
  });

  it('searches students by ID or name and filters by department, semester, and section', () => {
    const store = createAppStore();

    // Search by ID
    store.dispatch(setStudentSearch('STU-2401'));
    expect(selectFilteredStudents(store.getState())).toHaveLength(1);
    expect(selectFilteredStudents(store.getState())[0].name).toBe('Aniruddha Kar');

    // Search by name
    store.dispatch(setStudentSearch('diya'));
    expect(selectFilteredStudents(store.getState())).toHaveLength(1);

    // Department + Semester + Section filter
    store.dispatch(resetStudentFilters());
    store.dispatch(setDepartmentFilter('BCA'));
    store.dispatch(setSemesterFilter(5));
    store.dispatch(setSectionFilter('B'));
    const filtered = selectFilteredStudents(store.getState());
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every((s) => s.department === 'BCA' && s.semester === 5 && s.section === 'B')
    ).toBe(true);
  });

  it('handles fetchStudentsAsync fulfilled and rejected states', async () => {
    const store = createAppStore();

    const failRes = await store.dispatch(
      fetchStudentsAsync({ simulateFailure: true, delayMs: 5 })
    );
    expect(fetchStudentsAsync.rejected.match(failRes)).toBe(true);
    expect(store.getState().students.status).toBe('failed');

    const okRes = await store.dispatch(fetchStudentsAsync({ delayMs: 5 }));
    expect(fetchStudentsAsync.fulfilled.match(okRes)).toBe(true);
    expect(store.getState().students.status).toBe('succeeded');
    expect(selectAllStudents(store.getState()).length).toBe(16);
  });
});
