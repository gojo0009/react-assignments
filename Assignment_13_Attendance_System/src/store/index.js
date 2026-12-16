import { configureStore } from '@reduxjs/toolkit';
import studentsReducer from './slices/studentsSlice';
import subjectsReducer from './slices/subjectsSlice';
import attendanceReducer from './slices/attendanceSlice';
import filtersReducer from './slices/filtersSlice';
import { actionMonitorMiddleware } from './middleware/actionMonitorMiddleware';
import {
  persistenceMiddleware,
  loadPersistedAttendanceState
} from './middleware/persistenceMiddleware';

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: {
      students: studentsReducer,
      subjects: subjectsReducer,
      attendance: attendanceReducer,
      filters: filtersReducer
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(actionMonitorMiddleware, persistenceMiddleware)
  });

export const store = createAppStore(loadPersistedAttendanceState());
