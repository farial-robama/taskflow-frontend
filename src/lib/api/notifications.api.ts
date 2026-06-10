// src/lib/api/notifications.api.ts
import apiClient from './client';

export const notificationsApi = {
  getNotifications: async (limit = 20) => {
    const response = await apiClient.get(`/notifications?limit=${limit}`);
    return response.data.data as {
      notifications: any[];
      unreadCount: number;
    };
  },
  markAsRead: async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await apiClient.patch('/notifications/read-all');
  },
  deleteNotification: async (id: string) => {
    await apiClient.delete(`/notifications/${id}`);
  },
};
