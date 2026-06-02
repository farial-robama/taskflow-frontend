// src/lib/api/client.ts
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import { store } from '@/store';
import { setCredentials, logout } from '@/store/slices/authSlice';

// We use a module-level variable (not Redux) to avoid circular dependency
// This is the "in-memory token" pattern — safe from XSS
let accessToken: string | null = null;

export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

export const getAccessToken = (): string | null => {
  return accessToken;
};

// Create the main Axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,  // 15 second timeout
  withCredentials: true,  // Send cookies (including httpOnly refresh token) with every request
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ===========================
// REQUEST INTERCEPTOR
// ===========================
// Runs BEFORE every request is sent
// Attaches the access token to the Authorization header

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ===========================
// RESPONSE INTERCEPTOR
// ===========================
// Runs AFTER every response is received
// Handles 401 errors by attempting to refresh the token automatically

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

// Process all queued requests after refresh
const processQueue = (error: any, token: string | null = null): void => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  // Success responses — just pass through
  (response) => response,

  // Error responses — handle 401 (token expired)
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Only handle 401 errors that haven't been retried yet
    // Also skip refresh endpoint itself (prevent infinite loops)
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      if (isRefreshing) {
        // Another refresh is in progress — queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }).catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh — the httpOnly refresh token cookie is sent automatically
        const response = await apiClient.post('/auth/refresh');
        const newAccessToken = response.data.data.accessToken;

        // Update stored token
        setAccessToken(newAccessToken);

        // Update Redux store
        const currentUser = store.getState().auth.user;
        if (currentUser) {
          store.dispatch(setCredentials({ user: currentUser, accessToken: newAccessToken }));
        }

        // Process all queued requests with new token
        processQueue(null, newAccessToken);

        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);

      } catch (refreshError) {
        // Refresh failed — user must log in again
        processQueue(refreshError, null);
        setAccessToken(null);
        store.dispatch(logout());

        // Redirect to login (client-side only)
        if (typeof window !== 'undefined') {
          window.location.href = '/login?session=expired';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;