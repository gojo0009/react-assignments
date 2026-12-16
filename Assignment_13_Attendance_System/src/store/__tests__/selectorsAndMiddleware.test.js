import { describe, it, expect, beforeEach } from 'vitest';
import { createAppStore } from '../index';
import {
  selectOverallKpis,
  selectStudentAttendanceSummaries,
  selectBelowThresholdStudents,
  selectSubjectAttendanceSummaries,
  selectDailyAttendanceSummaries,
  selectMonthlyAttendanceSummaries
} from '../selectors/attendanceSelectors';
import { setThreshold, setReportSubject } from '../slices/filtersSlice';
import { upsertAttendanceRecord } from '../slices/attendanceSlice';
import { clearMonitorLogs, getMonitorSnapshot } from '../middleware/actionMonitor';
import {
  loadPersistedAttendanceState,
  ATTENDANCE_STORAGE_KEY
} from '../middleware/persistenceMiddleware';

const makeMemoryStorage = () => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k)
  };
};

describe('Memoized attendance selectors, percentage math & custom middleware', () => {
  beforeEach(() => {
    clearMonitorLogs();
    globalThis.localStorage = makeMemoryStorage();
  });

  it('calculates KPIs, individual percentages, and identifies below-threshold students (< 45%)', () => {
    const store = createAppStore();

    const kpis = selectOverallKpis(store.getState());
    expect(kpis.totalStudents).toBe(16);
    expect(kpis.present).toBeGreaterThan(0);
    expect(kpis.absent).toBeGreaterThan(0);
    expect(kpis.late).toBeGreaterThan(0);
    expect(kpis.placed).toBeGreaterThan(0);
    expect(kpis.official).toBeGreaterThan(0);

    // Default threshold is 45%
    const below45 = selectBelowThresholdStudents(store.getState());
    expect(below45.length).toBeGreaterThanOrEqual(3);
    expect(below45.every((item) => item.percentage < 45)).toBe(true);

    // Raising threshold dynamically expands alert set
    store.dispatch(setThreshold(90));
    const below90 = selectBelowThresholdStudents(store.getState());
    expect(below90.length).toBeGreaterThan(below45.length);
  });

  it('computes subject, daily, and monthly attendance summaries accurately', () => {
    const store = createAppStore();

    const subjects = selectSubjectAttendanceSummaries(store.getState());
    const daily = selectDailyAttendanceSummaries(store.getState());
    const monthly = selectMonthlyAttendanceSummaries(store.getState());

    expect(subjects.length).toBeGreaterThanOrEqual(5);
    expect(daily.length).toBeGreaterThanOrEqual(5);
    expect(monthly.length).toBeGreaterThanOrEqual(1);

    // Filter reports by subject
    store.dispatch(setReportSubject('CS501'));
    const filteredSubjects = selectSubjectAttendanceSummaries(store.getState());
    expect(filteredSubjects).toHaveLength(1);
    expect(filteredSubjects[0].code).toBe('CS501');

    const filteredStudents = selectStudentAttendanceSummaries(store.getState());
    const aniruddha = filteredStudents.find((s) => s.student.id === 'STU-2401');
    expect(aniruddha?.percentage).toBe(100);
  });

  it('logs dispatched actions via actionMonitorMiddleware and persists state via persistenceMiddleware', () => {
    const storeA = createAppStore();

    storeA.dispatch(
      upsertAttendanceRecord({
        date: '2026-12-22',
        subjectCode: 'CS501',
        studentId: 'STU-2401',
        status: 'E'
      })
    );

    const monitor = getMonitorSnapshot();
    expect(monitor.stats.total).toBeGreaterThanOrEqual(1);
    expect(monitor.logs[0].type).toBe('attendance/upsertAttendanceRecord');
    expect(globalThis.localStorage.getItem(ATTENDANCE_STORAGE_KEY)).toBeTruthy();

    // Hydrate a fresh store simulating browser refresh
    const rehydrated = loadPersistedAttendanceState();
    const storeB = createAppStore(rehydrated);
    expect(storeB.getState().attendance.recordsByKey['2026-12-22__CS501__STU-2401']?.status).toBe('E');
  });
});
