import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types/user.types';
import { authApi } from '@/lib/api/auth.api';
import { setAccessToken } from '@/lib/api/client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSessionLoading: boolean;
  // Set when checkAuthSession fails for a reason OTHER than "you're not
  // logged in" (429 rate limited, 5xx, network error/timeout). Kept
  // separate from isAuthenticated so the dashboard layout can show a
  // retry state instead of redirecting to /login — redirecting on a
  // transient failure sends you to /login while your refresh-token
  // cookie is still valid, middleware bounces you straight back to
  // /dashboard, and the resulting loop is what kept re-triggering the
  // rate limit in the first place.
  sessionCheckError: string | null;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false, // ← was true, now false
  isSessionLoading: true, // ← new flag for startup session check
  sessionCheckError: null,
  error: null,
};

interface CheckSessionRejection {
  definitive: boolean; // true only for a real 401 ("you are not logged in")
  message: string;
}

export const checkAuthSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      const { accessToken } = await authApi.refreshToken();
      setAccessToken(accessToken);
      const user = await authApi.getMe();
      return { user, accessToken };
    } catch (error: any) {
      const status = error?.response?.status;

      // Only a definitive 401 means "you are not logged in". Everything
      // else — 429 rate limited, 5xx, timeout, no response at all — is
      // transient and must NOT be treated as a logout.
      if (status === 401) {
        return rejectWithValue({
          definitive: true,
          message: 'Session expired',
        } as CheckSessionRejection);
      }

      const message =
        status === 429
          ? 'Too many requests — please wait a moment and try again.'
          : 'Could not verify your session. Please try again.';

      return rejectWithValue({ definitive: false, message } as CheckSessionRejection);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);
      setAccessToken(response.data.accessToken);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Login failed';
      return rejectWithValue(message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    credentials: { name: string; email: string; password: string; confirmPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authApi.register(credentials);
      setAccessToken(response.data.accessToken);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Registration failed';
      return rejectWithValue(message);
    }
  }
);

export const googleLoginUser = createAsyncThunk(
  'auth/googleLogin',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.googleLogin();
      setAccessToken(response.data.accessToken);
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error?.message || 'Google sign-in failed';
      return rejectWithValue(message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await authApi.logout();
    setAccessToken(null);
  } catch (error: any) {
    return rejectWithValue(error.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; accessToken: string }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.isSessionLoading = false;
      state.sessionCheckError = null;
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.isSessionLoading = false;
      state.sessionCheckError = null;
      state.error = null;
      setAccessToken(null);
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    // checkAuthSession — uses isSessionLoading, not isLoading
    builder
      .addCase(checkAuthSession.pending, (state) => {
        state.isSessionLoading = true;
        state.sessionCheckError = null;
      })
      .addCase(checkAuthSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isSessionLoading = false;
        state.sessionCheckError = null;
      })
      .addCase(checkAuthSession.rejected, (state, action) => {
        state.isSessionLoading = false;
        const payload = action.payload as CheckSessionRejection | undefined;

        if (payload?.definitive) {
          // Real 401 — you are actually not logged in.
          state.isAuthenticated = false;
          state.sessionCheckError = null;
        } else {
          // Transient failure — leave isAuthenticated untouched (don't force
          // a logout/redirect) and surface a retryable error instead.
          state.sessionCheckError = payload?.message || 'Could not verify your session.';
        }
      });

    // loginUser
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // registerUser
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // googleLoginUser
    builder
      .addCase(googleLoginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleLoginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(googleLoginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // logoutUser
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
    });
  },
});

export const { setCredentials, logout, clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;