import { recordTelemetryAction } from './actionTelemetry';

const detectActionPhase = (type = '') => {
  if (type.endsWith('/pending')) return 'pending';
  if (type.endsWith('/fulfilled')) return 'fulfilled';
  if (type.endsWith('/rejected')) return 'rejected';
  return 'sync';
};

const summarizePayload = (payload) => {
  if (payload === undefined) return 'void';
  if (payload === null) return 'null';
  if (Array.isArray(payload)) return `Array(${payload.length})`;
  if (typeof payload === 'object') {
    const keys = Object.keys(payload).slice(0, 4);
    return `{ ${keys.join(', ')}${Object.keys(payload).length > 4 ? ', ...' : ''} }`;
  }
  return String(payload).slice(0, 60);
};

/**
 * Custom Redux Middleware: logs dispatched actions, tracks async thunk phases
 * (pending / fulfilled / rejected), and measures reducer execution time.
 */
export const actionLoggerMiddleware = (storeApi) => (next) => (action) => {
  if (!action || typeof action.type !== 'string') {
    return next(action);
  }

  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const result = next(action);
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const phase = detectActionPhase(action.type);
  const durationMs = Math.max(0.01, Math.round((end - start) * 100) / 100);
  const state = storeApi.getState();

  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: action.type,
    phase,
    durationMs,
    payloadSummary: summarizePayload(action.payload),
    timestamp: new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }),
    cartCountAfter: state.cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0
  };

  recordTelemetryAction(entry);

  if (typeof window !== 'undefined' && import.meta.env?.DEV) {
    const badgeColor =
      phase === 'fulfilled'
        ? '#10b981'
        : phase === 'rejected'
          ? '#f43f5e'
          : phase === 'pending'
            ? '#f59e0b'
            : '#818cf8';
    console.info(
      `%c[Redux ${phase.toUpperCase()}]%c ${action.type} (${durationMs}ms)`,
      `color:${badgeColor};font-weight:700`,
      'color:inherit',
      { payload: action.payload }
    );
  }

  return result;
};
