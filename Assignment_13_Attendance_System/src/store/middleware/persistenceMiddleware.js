export const ATTENDANCE_STORAGE_KEY = 'attendflow_redux_state_v1';

const hasStorage = () => {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
};

export const loadPersistedAttendanceState = () => {
  if (!hasStorage()) return undefined;
  try {
    const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);

    const preloaded = {};
    if (Array.isArray(parsed.students)) {
      preloaded.students = {
        items: parsed.students,
        status: 'succeeded',
        error: null
      };
    }
    if (Array.isArray(parsed.subjects) && parsed.subjects.length > 0) {
      preloaded.subjects = { items: parsed.subjects };
    }
    if (parsed.recordsByKey && typeof parsed.recordsByKey === 'object') {
      preloaded.attendance = {
        recordsByKey: parsed.recordsByKey,
        saveStatus: 'idle',
        saveError: null,
        lastSaveNotice: null,
        duplicateWarning: null
      };
    }
    return Object.keys(preloaded).length > 0 ? preloaded : undefined;
  } catch (err) {
    console.error('Failed to hydrate persisted AttendFlow state:', err);
    return undefined;
  }
};

/**
 * Custom Redux Middleware: preserves students, subjects, and attendance records
 * in localStorage across browser refreshes.
 */
export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (
    hasStorage() &&
    action &&
    typeof action.type === 'string' &&
    (action.type.startsWith('students/') ||
      action.type.startsWith('subjects/') ||
      action.type.startsWith('attendance/'))
  ) {
    try {
      const state = storeApi.getState();
      localStorage.setItem(
        ATTENDANCE_STORAGE_KEY,
        JSON.stringify({
          students: state.students.items,
          subjects: state.subjects.items,
          recordsByKey: state.attendance.recordsByKey
        })
      );
    } catch (err) {
      console.error('Failed to persist AttendFlow state:', err);
    }
  }

  return result;
};
