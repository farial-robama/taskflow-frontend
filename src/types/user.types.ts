// src/types/user.types.ts
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string | null;
  provider: 'local' | 'google';
  role: 'user' | 'admin';
  isVerified: boolean;
  workspaces: string[];
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
  };
  lastSeen: string;
  createdAt: string;
  updatedAt: string;
  avatarUrl?: string;  // virtual field from backend
}

// src/types/auth.types.ts
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    accessToken: string;
  };
}

// src/types/api.types.ts
export interface ApiError {
  success: false;
  error: {
    message: string;
    code: string;
    statusCode: number;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
}

export interface ApiSuccess<T = any> {
  success: true;
  message: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}