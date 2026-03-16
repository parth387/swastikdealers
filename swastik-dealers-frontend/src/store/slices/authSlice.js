import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../services/api';

/**
 * Async Thunks - Authentication API calls
 */

// Sign up
export const signUp = createAsyncThunk(
  'auth/signUp',
  async (userData, { rejectWithValue }) => {
    try {
      const { data, error } = await authAPI.signUp(userData);
      if (error) {
        // If error is an object with status 400, return the validation errors
        if (error.status === 400 && error.data) {
          return rejectWithValue(error.data);
        }
        return rejectWithValue(error);
      }
      // Store token in localStorage
      if (data.token) {
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Signup failed');
    }
  }
);

// Login
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    const { data, error } = await authAPI.login(credentials);
    if (error) {
      return rejectWithValue(error);
    }
    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  }
);

// Logout
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    const { data, error } = await authAPI.logout();
    if (error) {
      return rejectWithValue(error);
    }
    // Clear localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    return data;
  }
);

  // Check authentication status
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const { data, error } = await authAPI.checkAuth();
      if (error) {
        // Clear invalid token
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        // Return unauthenticated state instead of rejecting
        return { authenticated: false };
      }
      // Update user in localStorage if authenticated
      if (data && data.authenticated && data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
      } else {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        return { authenticated: false };
      }
    } catch (err) {
      // Handle network errors gracefully
      console.warn('Auth check failed:', err);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      return { authenticated: false };
    }
  }
);

// Get user profile
export const getUserProfile = createAsyncThunk(
  'auth/getUserProfile',
  async (_, { rejectWithValue }) => {
    const { data, error } = await authAPI.getProfile();
    if (error) {
      return rejectWithValue(error);
    }
    // Update user in localStorage
    if (data) {
      localStorage.setItem('user', JSON.stringify(data));
    }
    return data;
  }
);

/**
 * Auth Slice - Authentication State Management
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    // User data
    user: null,
    // Authentication status
    isAuthenticated: false,
    // Token
    token: null,
    // Loading states
    loading: false,
    checkingAuth: true, // Initially checking auth status
    // Error states
    error: null,
    /** Signup validation errors: { username: [...], email: [...], ... } for field-level display */
    signUpErrors: null,
    // First visit flag
    isFirstVisit: true,
  },
  reducers: {
    // Initialize auth from localStorage
    initializeAuth: (state) => {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr) {
        try {
          state.user = JSON.parse(userStr);
          state.token = token;
          state.isAuthenticated = true;
          // If user is authenticated, they've visited before
          state.isFirstVisit = false;
        } catch (e) {
          // Invalid data, clear it
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        }
      }
      
      // Check if first visit (only if not authenticated)
      if (!state.isAuthenticated) {
        const hasVisited = localStorage.getItem('has_visited');
        state.isFirstVisit = !hasVisited;
      } else {
        state.isFirstVisit = false;
      }
    },
    
    // Set first visit as completed
    setVisited: (state) => {
      state.isFirstVisit = false;
      localStorage.setItem('has_visited', 'true');
    },
    
    // Clear error
    clearError: (state) => {
      state.error = null;
      state.signUpErrors = null;
    },
    
    // Update user data
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    },
  },
  extraReducers: (builder) => {
    // Sign up
    builder
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.signUpErrors = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.isFirstVisit = false;
        state.error = null;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        // Extract error message from payload
        const errorMsg = action.payload;
        
        // Handle validation errors (400 Bad Request)
        if (typeof errorMsg === 'object' && errorMsg !== null) {
          state.signUpErrors = errorMsg;
          const errors = [];
          if (errorMsg.username) {
            errors.push(`Username: ${Array.isArray(errorMsg.username) ? errorMsg.username.join(', ') : errorMsg.username}`);
          }
          if (errorMsg.email) {
            errors.push(`Email: ${Array.isArray(errorMsg.email) ? errorMsg.email.join(', ') : errorMsg.email}`);
          }
          if (errorMsg.password) {
            errors.push(`Password: ${Array.isArray(errorMsg.password) ? errorMsg.password.join(', ') : errorMsg.password}`);
          }
          if (errorMsg.password_confirm) {
            errors.push(`Password Confirm: ${Array.isArray(errorMsg.password_confirm) ? errorMsg.password_confirm.join(', ') : errorMsg.password_confirm}`);
          }
          if (errorMsg.role) {
            errors.push(`Role: ${Array.isArray(errorMsg.role) ? errorMsg.role.join(', ') : errorMsg.role}`);
          }
          if (errorMsg.non_field_errors) {
            errors.push(...(Array.isArray(errorMsg.non_field_errors) ? errorMsg.non_field_errors : [errorMsg.non_field_errors]));
          }
          if (errorMsg.detail) {
            errors.push(errorMsg.detail);
          }
          
          state.error = errors.length > 0 ? errors.join('. ') : 'Sign up failed. Please check your information.';
        } else if (typeof errorMsg === 'string') {
          state.error = errorMsg;
          state.signUpErrors = null;
        } else {
          state.error = 'Sign up failed. Please check your information.';
          state.signUpErrors = null;
        }
        state.isAuthenticated = false;
      });

    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.isFirstVisit = false;
        state.error = null;
        // Mark as visited after successful login
        localStorage.setItem('has_visited', 'true');
        // Mark that user just logged in for CAPTCHA
        sessionStorage.setItem('just_logged_in', 'true');
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        // Extract error message from payload
        const errorMsg = action.payload;
        if (typeof errorMsg === 'string') {
          state.error = errorMsg;
        } else if (errorMsg?.detail) {
          state.error = errorMsg.detail;
        } else if (errorMsg?.non_field_errors) {
          state.error = errorMsg.non_field_errors[0];
        } else {
          state.error = 'Login failed. Please check your credentials.';
        }
        state.isAuthenticated = false;
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // Still clear local state on logout error
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });

    // Check auth
    builder
      .addCase(checkAuth.pending, (state) => {
        state.checkingAuth = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.checkingAuth = false;
        if (action.payload && action.payload.authenticated) {
          state.user = action.payload.user;
          state.isAuthenticated = true;
          state.token = localStorage.getItem('auth_token');
        } else {
          state.user = null;
          state.isAuthenticated = false;
          state.token = null;
        }
      })
      .addCase(checkAuth.rejected, (state) => {
        state.checkingAuth = false;
        state.user = null;
        state.isAuthenticated = false;
        state.token = null;
      });

    // Get profile
    builder
      .addCase(getUserProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(getUserProfile.rejected, (state) => {
        // Handle error silently or update state
      });
  },
});

// Export actions
export const {
  initializeAuth,
  setVisited,
  clearError,
  updateUser,
} = authSlice.actions;

// Export selectors
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectToken = (state) => state.auth.token;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectCheckingAuth = (state) => state.auth.checkingAuth;
export const selectAuthError = (state) => state.auth.error;
export const selectSignUpErrors = (state) => state.auth.signUpErrors;
export const selectIsFirstVisit = (state) => state.auth.isFirstVisit;
export const selectUserRole = (state) => state.auth.user?.role || 'visitor';

export default authSlice.reducer;
