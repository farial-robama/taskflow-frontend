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


