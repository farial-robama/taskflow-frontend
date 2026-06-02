// src/lib/api/auth.api.ts
import apiClient from './client';
import { AuthResponse, User } from '@/types';
import { signInWithGoogle, signOutFromFirebase } from '@/lib/firebase';

export const authApi = {

  register: async (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  login: async (data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  // Google login: gets Firebase token first, then exchanges with our backend
  googleLogin: async (): Promise<AuthResponse> => {
    const idToken = await signInWithGoogle();
    const response = await apiClient.post<AuthResponse>('/auth/google', { idToken });
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
    await signOutFromFirebase();
  },

  refreshToken: async (): Promise<{ accessToken: string }> => {
    const response = await apiClient.post<{ data: { accessToken: string } }>('/auth/refresh');
    return response.data.data;
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<{ data: { user: User } }>('/auth/me');
    return response.data.data.user;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch<{ data: { user: User } }>('/auth/me', data);
    return response.data.data.user;
  },
};