import { recordMonitorEntry } from './actionMonitor';

const getPhase = (type = '') => {
  if (type.endsWith('/pending')) return 'pending';
  if (type.endsWith('/fulfilled')) return 'fulfilled';
  if (type.endsWith('/rejected')) return 'rejected';
  return 'sync';
};

/**
 * Custom Redux Middleware: monitors and logs all student, subject, filter,
 * and attendance actions including async thunk phases and execution timing.
 */
export const actionMonitorMiddleware = (storeApi) => (next) => (action) => {
  if (!action || typeof action.type !== 'string') {
    return next(action);
  }

  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const result = next(action);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const phase = getPhase(action.type);
  const durationMs = Math.max(0.01, Math.round((t1 - t0) * 100) / 100);
  const state = storeApi.getState();

  recordMonitorEntry({
    id: `mon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: action.type,
    phase,
    durationMs,
    recordsTotal: Object.keys(state.attendance?.recordsByKey || {}).length,
    studentsTotal: state.students?.items?.length || 0,
    timestamp: new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  });

  if (typeof window !== 'undefined' && import.meta.env?.DEV) {
    console.info(`[AttendFlow ${phase.toUpperCase()}] ${action.type} (${durationMs}ms)`);
  }

  return result;
};
