import { createSlice } from '@reduxjs/toolkit';
import { getTodayStr, getCurrentMonthKey } from '../../data/seedData';

const initialState = {
  // Student directory search & filters
  studentSearch: '',
  department: 'All',
  semester: 'All',
  section: 'All',

  // Attendance Marking session selection
  markingDate: getTodayStr(),
  markingSemester: 5,
  markingSection: 'A',
  markingSubject: 'CS501',

  // Reports & analytics filters
  reportMode: 'daily', // 'daily' | 'monthly'
  reportStudentId: 'All',
  reportSubject: 'All',
  reportSemester: 'All',
  reportStartDate: '',
  reportEndDate: '',
  reportMonth: getCurrentMonthKey(),

  // Configurable low-attendance alert threshold (e.g., 45%)
  threshold: 45
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStudentSearch(state, action) {
      state.studentSearch = action.payload;
    },
    setDepartmentFilter(state, action) {
      state.department = action.payload;
    },
    setSemesterFilter(state, action) {
      state.semester = action.payload;
    },
    setSectionFilter(state, action) {
      state.section = action.payload;
    },
    resetStudentFilters(state) {
      state.studentSearch = '';
      state.department = 'All';
      state.semester = 'All';
      state.section = 'All';
    },

    // Marking Class Selection
    setMarkingDate(state, action) {
      state.markingDate = action.payload;
    },
    setMarkingSemester(state, action) {
      state.markingSemester = Number(action.payload);
    },
    setMarkingSection(state, action) {
      state.markingSection = action.payload;
    },
    setMarkingSubject(state, action) {
      state.markingSubject = action.payload;
    },

    // Report Filters
    setReportMode(state, action) {
      state.reportMode = action.payload;
    },
    setReportStudentId(state, action) {
      state.reportStudentId = action.payload;
    },
    setReportSubject(state, action) {
      state.reportSubject = action.payload;
    },
    setReportSemester(state, action) {
      state.reportSemester = action.payload;
    },
    setReportStartDate(state, action) {
      state.reportStartDate = action.payload;
    },
    setReportEndDate(state, action) {
      state.reportEndDate = action.payload;
    },
    setReportMonth(state, action) {
      state.reportMonth = action.payload;
    },
    setThreshold(state, action) {
      const val = Math.min(95, Math.max(10, Number(action.payload) || 45));
      state.threshold = val;
    },
    resetReportFilters(state) {
      state.reportStudentId = 'All';
      state.reportSubject = 'All';
      state.reportSemester = 'All';
      state.reportStartDate = '';
      state.reportEndDate = '';
    }
  }
});

export const {
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  resetStudentFilters,
  setMarkingDate,
  setMarkingSemester,
  setMarkingSection,
  setMarkingSubject,
  setReportMode,
  setReportStudentId,
  setReportSubject,
  setReportSemester,
  setReportStartDate,
  setReportEndDate,
  setReportMonth,
  setThreshold,
  resetReportFilters
} = filtersSlice.actions;

export const selectFilters = (state) => state.filters;

export default filtersSlice.reducer;
