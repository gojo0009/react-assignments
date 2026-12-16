import { describe, it, expect } from 'vitest';
import { createAppStore } from '../index';
import {
  upsertAttendanceRecord,
  addAttendanceRecordStrict,
  saveClassAttendanceAsync
} from '../slices/attendanceSlice';
import { deleteStudent } from '../slices/studentsSlice';
import { selectAllAttendanceRecords } from '../selectors/attendanceSelectors';
import { makeAttendanceKey } from '../../utils/attendanceConfig';

describe('attendanceSlice reducers, duplicate prevention & async saves', () => {
  it('marks P, A, PL, E, L and prevents duplicate entries for same student, subject, and date', () => {
    const store = createAppStore();
    const date = '2026-12-20';
    const subjectCode = 'CS501';
    const studentId = 'STU-2401';

    // Strict add succeeds first time
    store.dispatch(addAttendanceRecordStrict({ date, subjectCode, studentId, status: 'P' }));
    const countAfterFirst = selectAllAttendanceRecords(store.getState()).length;
    expect(store.getState().attendance.duplicateWarning).toBeNull();

    // Second strict add for exact same (student, subject, date) is blocked
    store.dispatch(addAttendanceRecordStrict({ date, subjectCode, studentId, status: 'A' }));
    expect(selectAllAttendanceRecords(store.getState()).length).toBe(countAfterFirst);
    expect(store.getState().attendance.duplicateWarning).toMatch(/Duplicate prevented/i);

    // Upsert updates existing record in-place without increasing total count
    store.dispatch(upsertAttendanceRecord({ date, subjectCode, studentId, status: 'PL' }));
    expect(selectAllAttendanceRecords(store.getState()).length).toBe(countAfterFirst);
    const key = makeAttendanceKey(date, subjectCode, studentId);
    expect(store.getState().attendance.recordsByKey[key].status).toBe('PL');
  });

  it('saves batch class attendance asynchronously via saveClassAttendanceAsync without duplicates', async () => {
    const store = createAppStore();
    const date = '2026-12-21';

    const first = await store.dispatch(
      saveClassAttendanceAsync({
        date,
        subjectCode: 'CS501',
        entries: [
          { studentId: 'STU-2401', status: 'P' },
          { studentId: 'STU-2402', status: 'E' },
          { studentId: 'STU-2403', status: 'PL' },
          { studentId: 'STU-2404', status: 'A' }
        ],
        delayMs: 5
      })
    );
    expect(saveClassAttendanceAsync.fulfilled.match(first)).toBe(true);
    const countAfterSave = selectAllAttendanceRecords(store.getState()).length;

    // Re-saving same class date & subject updates records without duplicating
    const second = await store.dispatch(
      saveClassAttendanceAsync({
        date,
        subjectCode: 'CS501',
        entries: [
          { studentId: 'STU-2401', status: 'L' },
          { studentId: 'STU-2404', status: 'P' }
        ],
        delayMs: 5
      })
    );
    expect(saveClassAttendanceAsync.fulfilled.match(second)).toBe(true);
    expect(selectAllAttendanceRecords(store.getState()).length).toBe(countAfterSave);
    expect(
      store.getState().attendance.recordsByKey[makeAttendanceKey(date, 'CS501', 'STU-2401')].status
    ).toBe('L');

    // Simulated async save rejection
    const failed = await store.dispatch(
      saveClassAttendanceAsync({
        date,
        subjectCode: 'CS501',
        entries: [{ studentId: 'STU-2401', status: 'P' }],
        simulateFailure: true,
        delayMs: 5
      })
    );
    expect(saveClassAttendanceAsync.rejected.match(failed)).toBe(true);
    expect(store.getState().attendance.saveStatus).toBe('failed');
  });

  it('cleans up student attendance records via extraReducers when student is deleted', () => {
    const store = createAppStore();
    const beforeHasStu = selectAllAttendanceRecords(store.getState()).some(
      (r) => r.studentId === 'STU-2404'
    );
    expect(beforeHasStu).toBe(true);

    store.dispatch(deleteStudent('STU-2404'));
    const afterHasStu = selectAllAttendanceRecords(store.getState()).some(
      (r) => r.studentId === 'STU-2404'
    );
    expect(afterHasStu).toBe(false);
  });
});
