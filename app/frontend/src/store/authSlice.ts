import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { TOKEN_STORAGE_KEY } from '../constants/app.constants';
import type { TUser } from '../types/user.schema';
import { frontendEnv } from '../utils/env.utils';

export interface IAuthState {
  apiBaseUrl: string;
  bearerToken: string;
  currentUser: TUser | null;
}

function readStoredToken(): string {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function persistToken(token: string): void {
  try {
    if (token.trim()) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors in restricted environments
  }
}

const initialState: IAuthState = {
  apiBaseUrl: frontendEnv.VITE_API_BASE_URL,
  bearerToken: readStoredToken(),
  currentUser: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setApiBaseUrl(state, action: PayloadAction<string>) {
      state.apiBaseUrl = action.payload;
    },
    setBearerToken(state, action: PayloadAction<string>) {
      state.bearerToken = action.payload;
      persistToken(action.payload);
      if (!action.payload.trim()) {
        state.currentUser = null;
      }
    },
    setCurrentUser(state, action: PayloadAction<TUser | null>) {
      state.currentUser = action.payload;
    },
    clearSession(state) {
      state.bearerToken = '';
      state.currentUser = null;
      persistToken('');
    },
  },
});

export const {
  setApiBaseUrl,
  setBearerToken,
  setCurrentUser,
  clearSession,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
