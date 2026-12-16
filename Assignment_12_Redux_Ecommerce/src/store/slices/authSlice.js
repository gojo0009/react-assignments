import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const DEMO_ACCOUNTS = [
  {
    id: 'usr-101',
    name: 'Aniruddha Kar',
    email: 'shopper@storeflow.dev',
    password: 'Shop@123',
    role: 'Prime Member'
  },
  {
    id: 'usr-102',
    name: 'Store Admin',
    email: 'admin@storeflow.dev',
    password: 'Admin@123',
    role: 'Administrator'
  }
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulated async login thunk demonstrating pending, fulfilled, and rejected auth states.
 */
export const loginUserAsync = createAsyncThunk(
  'auth/loginUserAsync',
  async ({ email, password, delayMs = 450 }, { rejectWithValue }) => {
    await delay(delayMs);

    const normalizedEmail = (email || '').trim().toLowerCase();
    const match = DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    );

    if (!match) {
      return rejectWithValue(
        'Invalid email or password. Use a demo account (shopper@storeflow.dev / Shop@123).'
      );
    }

    const token = `sf_tok_${btoa(`${match.id}:${Date.now()}`).replace(/=+$/, '')}`;
    return {
      user: {
        id: match.id,
        name: match.name,
        email: match.email,
        role: match.role
      },
      token,
      loggedInAt: new Date().toISOString()
    };
  }
);

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUserAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUserAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Login failed.';
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;

export default authSlice.reducer;
