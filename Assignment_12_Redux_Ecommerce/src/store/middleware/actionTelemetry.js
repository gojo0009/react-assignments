// Lightweight telemetry feed written by custom actionLoggerMiddleware
// so the in-app Redux Inspector can inspect every dispatched action & async phase
// without creating infinite Redux dispatch loops.

const MAX_LOGS = 60;
let logs = [];
let stats = {
  total: 0,
  sync: 0,
  pending: 0,
  fulfilled: 0,
  rejected: 0
};
const listeners = new Set();

const notifyListeners = () => {
  const snapshot = getTelemetrySnapshot();
  listeners.forEach((fn) => fn(snapshot));
};

export const recordTelemetryAction = (entry) => {
  stats = {
    ...stats,
    total: stats.total + 1,
    [entry.phase]: (stats[entry.phase] || 0) + 1
  };
  logs = [entry, ...logs].slice(0, MAX_LOGS);
  notifyListeners();
};

export const clearTelemetryLogs = () => {
  logs = [];
  stats = { total: 0, sync: 0, pending: 0, fulfilled: 0, rejected: 0 };
  notifyListeners();
};

export const getTelemetrySnapshot = () => ({
  logs,
  stats
});

export const subscribeTelemetry = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
