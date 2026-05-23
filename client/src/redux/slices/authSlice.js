import { createSlice } from '@reduxjs/toolkit';

// Load values from LocalStorage safely
const token = localStorage.getItem('shopnow_token') || null;
let user = null;

try {
  const cachedUser = localStorage.getItem('shopnow_user');
  if (cachedUser) {
    user = JSON.parse(cachedUser);
  }
} catch (error) {
  console.error('Failed to parse cached user info:', error);
  localStorage.removeItem('shopnow_user');
}

const initialState = {
  user,
  token,
  isAuthenticated: !!token,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { token, data } = action.payload;
      state.token = token;
      state.user = data;
      state.isAuthenticated = true;
      state.error = null;
      
      // Persist to local storage
      localStorage.setItem('shopnow_token', token);
      localStorage.setItem('shopnow_user', JSON.stringify(data));
    },
    updateProfile: (state, action) => {
      const { data } = action.payload;
      state.user = { ...state.user, ...data };
      
      // Update local storage
      localStorage.setItem('shopnow_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
      
      // Purge local storage
      localStorage.removeItem('shopnow_token');
      localStorage.removeItem('shopnow_user');
      localStorage.removeItem('shopnow_cart_version'); // purge cart cache too
    },
    setAuthError: (state, action) => {
      state.error = action.payload;
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  }
});

export const { setCredentials, updateProfile, logout, setAuthError, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user && state.auth.user.role === 'admin';
export const selectAuthError = (state) => state.auth.error;
export const selectAuthLoading = (state) => state.auth.loading;
