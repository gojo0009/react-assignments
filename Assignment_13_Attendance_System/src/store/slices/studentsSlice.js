import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { INITIAL_STUDENTS } from '../../data/seedData';
import { fetchStudentsApi } from '../../api/attendanceApi';

export const fetchStudentsAsync = createAsyncThunk(
  'students/fetchStudentsAsync',
  async (options = {}, { rejectWithValue }) => {
    try {
      return await fetchStudentsApi(options);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load students.');
    }
  }
);

const initialState = {
  items: INITIAL_STUDENTS,
  status: 'succeeded', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent(state, action) {
      const payload = action.payload;
      const cleanId = String(payload.id || '').trim().toUpperCase();
      if (!cleanId) return;
      const exists = state.items.some((s) => s.id.toUpperCase() === cleanId);
      if (exists) {
        state.error = `Student ID "${cleanId}" already exists.`;
        return;
      }
      state.items.unshift({
        id: cleanId,
        name: payload.name.trim(),
        department: payload.department,
        semester: Number(payload.semester),
        section: payload.section,
        email: payload.email.trim()
      });
      state.error = null;
    },
    updateStudent(state, action) {
      const { originalId, data } = action.payload;
      const idx = state.items.findIndex((s) => s.id === originalId);
      if (idx === -1) return;
      state.items[idx] = {
        ...state.items[idx],
        name: data.name.trim(),
        department: data.department,
        semester: Number(data.semester),
        section: data.section,
        email: data.email.trim()
      };
      state.error = null;
    },
    deleteStudent(state, action) {
      const targetId = action.payload;
      state.items = state.items.filter((s) => s.id !== targetId);
    },
    clearStudentError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentsAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudentsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchStudentsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Failed to sync student roster.';
      });
  }
});

export const { addStudent, updateStudent, deleteStudent, clearStudentError } =
  studentsSlice.actions;

export const selectAllStudents = (state) => state.students.items;
export const selectStudentsStatus = (state) => state.students.status;
export const selectStudentsError = (state) => state.students.error;

export default studentsSlice.reducer;
