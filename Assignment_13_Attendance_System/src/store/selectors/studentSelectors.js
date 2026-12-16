import { createSelector } from '@reduxjs/toolkit';
import { selectAllStudents } from '../slices/studentsSlice';
import { selectFilters } from '../slices/filtersSlice';

/**
 * Memoized selector filtering students by ID/name keyword, department, semester, and section.
 */
export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const q = (filters.studentSearch || '').trim().toLowerCase();

    return students.filter((student) => {
      if (filters.department !== 'All' && student.department !== filters.department) {
        return false;
      }
      if (filters.semester !== 'All' && Number(student.semester) !== Number(filters.semester)) {
        return false;
      }
      if (filters.section !== 'All' && student.section !== filters.section) {
        return false;
      }
      if (q) {
        const hay = `${student.id} ${student.name} ${student.email} ${student.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }
);

/**
 * Memoized selector returning students registered for the selected
 * attendance marking class (semester + section).
 */
export const selectMarkingClassRoster = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    return students
      .filter(
        (s) =>
          Number(s.semester) === Number(filters.markingSemester) &&
          s.section === filters.markingSection
      )
      .sort((a, b) => a.id.localeCompare(b.id));
  }
);
