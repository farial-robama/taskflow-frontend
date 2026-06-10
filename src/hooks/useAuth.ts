// src/hooks/useAuth.ts
'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  checkAuthSession,
  loginUser,
  registerUser,
  googleLoginUser,
  logoutUser,
} from '@/store/slices/authSlice';

/**
 * useAuth — the main hook for authentication
 *
 * Use this in any component that needs auth state:
 * const { user, isAuthenticated, isLoading, login, logout } = useAuth();
 */
export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading, error, accessToken } = useAppSelector(
    (state) => state.auth
  );

  // Check session on app load (tries to use refresh token cookie)
  useEffect(() => {
    dispatch(checkAuthSession());
  }, [dispatch]);

  const login = async (email: string, password: string) => {
    return dispatch(loginUser({ email, password }));
  };

  const register = async (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => {
    return dispatch(registerUser(data));
  };

  const loginWithGoogle = async () => {
    return dispatch(googleLoginUser());
  };

  const logout = async () => {
    return dispatch(logoutUser());
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    accessToken,
    login,
    register,
    loginWithGoogle,
    logout,
    // Convenience getters
    isAdmin: user?.role === 'admin',
    userId: user?._id,
  };
}
