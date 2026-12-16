const MAX_LOGS = 60;
let logs = [];
let stats = { total: 0, sync: 0, pending: 0, fulfilled: 0, rejected: 0 };
const listeners = new Set();

const emit = () => {
  const snap = getMonitorSnapshot();
  listeners.forEach((fn) => fn(snap));
};

export const recordMonitorEntry = (entry) => {
  stats = {
    ...stats,
    total: stats.total + 1,
    [entry.phase]: (stats[entry.phase] || 0) + 1
  };
  logs = [entry, ...logs].slice(0, MAX_LOGS);
  emit();
};

export const clearMonitorLogs = () => {
  logs = [];
  stats = { total: 0, sync: 0, pending: 0, fulfilled: 0, rejected: 0 };
  emit();
};

export const getMonitorSnapshot = () => ({ logs, stats });

export const subscribeMonitor = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
