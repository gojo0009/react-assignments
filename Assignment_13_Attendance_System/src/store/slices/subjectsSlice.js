import { createSlice } from '@reduxjs/toolkit';
import { INITIAL_SUBJECTS } from '../../data/seedData';

const initialState = {
  items: INITIAL_SUBJECTS
};

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState,
  reducers: {
    addSubject(state, action) {
      const code = String(action.payload.code || '').trim().toUpperCase();
      if (!code || state.items.some((s) => s.code === code)) return;
      state.items.push({
        code,
        name: action.payload.name.trim(),
        department: action.payload.department,
        semester: Number(action.payload.semester),
        credits: Number(action.payload.credits) || 4
      });
    },
    deleteSubject(state, action) {
      state.items = state.items.filter((s) => s.code !== action.payload);
    },
    resetSubjects(state) {
      state.items = INITIAL_SUBJECTS;
    }
  }
});

export const { addSubject, deleteSubject, resetSubjects } = subjectsSlice.actions;
export const selectAllSubjects = (state) => state.subjects.items;

export default subjectsSlice.reducer;
