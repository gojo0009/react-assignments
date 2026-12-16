import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { generateInitialAttendanceRecords } from '../../data/seedData';
import { makeAttendanceKey } from '../../utils/attendanceConfig';
import { saveClassAttendanceApi } from '../../api/attendanceApi';
import { deleteStudent } from './studentsSlice';

/**
 * Async thunk to save an entire class attendance sheet via API.
 * Prevents duplicate entries for the same (studentId, subjectCode, date) by
 * normalizing each entry under a deterministic composite key.
 */
export const saveClassAttendanceAsync = createAsyncThunk(
  'attendance/saveClassAttendanceAsync',
  async (payload, { rejectWithValue }) => {
    try {
      return await saveClassAttendanceApi(payload);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to save attendance records.');
    }
  }
);

const initialState = {
  recordsByKey: generateInitialAttendanceRecords(),
  saveStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  saveError: null,
  lastSaveNotice: null,
  duplicateWarning: null
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    /**
     * Marks or updates a single student's attendance without creating duplicates.
     */
    upsertAttendanceRecord(state, action) {
      const { date, subjectCode, studentId, status, note = '' } = action.payload;
      if (!date || !subjectCode || !studentId || !status) return;
      const key = makeAttendanceKey(date, subjectCode, studentId);
      const existed = Boolean(state.recordsByKey[key]);

      state.recordsByKey[key] = {
        key,
        date,
        subjectCode,
        studentId,
        status,
        note,
        updatedAt: new Date().toISOString()
      };
      state.duplicateWarning = null;
      state.lastSaveNotice = existed
        ? `Updated existing attendance (${studentId} • ${subjectCode} • ${date}) to ${status}.`
        : `Recorded attendance (${studentId} • ${subjectCode} • ${date}) as ${status}.`;
    },

    /**
     * Strictly inserts a new attendance record and blocks duplicates for the
     * exact same (studentId, subjectCode, date) tuple.
     */
    addAttendanceRecordStrict(state, action) {
      const { date, subjectCode, studentId, status, note = '' } = action.payload;
      if (!date || !subjectCode || !studentId || !status) return;
      const key = makeAttendanceKey(date, subjectCode, studentId);

      if (state.recordsByKey[key]) {
        state.duplicateWarning = `Duplicate prevented: attendance for ${studentId} in ${subjectCode} on ${date} already exists (${state.recordsByKey[key].status}). Use Update instead.`;
        return;
      }

      state.recordsByKey[key] = {
        key,
        date,
        subjectCode,
        studentId,
        status,
        note,
        updatedAt: new Date().toISOString()
      };
      state.duplicateWarning = null;
    },

    deleteAttendanceRecord(state, action) {
      const key = action.payload;
      delete state.recordsByKey[key];
    },

    resetAttendanceData(state) {
      state.recordsByKey = generateInitialAttendanceRecords();
      state.saveStatus = 'idle';
      state.saveError = null;
      state.duplicateWarning = null;
      state.lastSaveNotice = 'Demo attendance records restored.';
    },

    clearAttendanceFeedback(state) {
      state.saveError = null;
      state.lastSaveNotice = null;
      state.duplicateWarning = null;
      if (state.saveStatus !== 'loading') state.saveStatus = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveClassAttendanceAsync.pending, (state) => {
        state.saveStatus = 'loading';
        state.saveError = null;
        state.duplicateWarning = null;
      })
      .addCase(saveClassAttendanceAsync.fulfilled, (state, action) => {
        const { date, subjectCode, entries, savedAt } = action.payload;
        let createdCount = 0;
        let updatedCount = 0;

        entries.forEach(({ studentId, status, note = '' }) => {
          const key = makeAttendanceKey(date, subjectCode, studentId);
          if (state.recordsByKey[key]) {
            updatedCount += 1;
          } else {
            createdCount += 1;
          }
          state.recordsByKey[key] = {
            key,
            date,
            subjectCode,
            studentId,
            status,
            note,
            updatedAt: savedAt
          };
        });

        state.saveStatus = 'succeeded';
        state.lastSaveNotice = `Saved ${subjectCode} (${date}): ${createdCount} new, ${updatedCount} updated (0 duplicates).`;
      })
      .addCase(saveClassAttendanceAsync.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.saveError =
          action.payload || action.error?.message || 'Unable to save attendance sheet.';
      })
      // Cross-slice cleanup: remove attendance records when a student is deleted
      .addCase(deleteStudent, (state, action) => {
        const deletedStudentId = action.payload;
        Object.keys(state.recordsByKey).forEach((key) => {
          if (state.recordsByKey[key]?.studentId === deletedStudentId) {
            delete state.recordsByKey[key];
          }
        });
      });
  }
});

export const {
  upsertAttendanceRecord,
  addAttendanceRecordStrict,
  deleteAttendanceRecord,
  resetAttendanceData,
  clearAttendanceFeedback
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
