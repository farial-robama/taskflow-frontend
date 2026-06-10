// src/lib/api/analytics.api.ts
import apiClient from './client';

export const analyticsApi = {
  getOverview: async (workspaceId: string) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/overview`);
    return r.data.data;
  },
  getDailyCompletions: async (workspaceId: string, days = 30) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/daily?days=${days}`);
    return r.data.data as any[];
  },
  getMemberProductivity: async (workspaceId: string) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/members`);
    return r.data.data as any[];
  },
  getWeeklyTrend: async (workspaceId: string) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/weekly`);
    return r.data.data as any[];
  },
  getTagUsage: async (workspaceId: string) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/tags`);
    return r.data.data as any[];
  },
  getProductivityScore: async (workspaceId: string) => {
    const r = await apiClient.get(`/analytics/${workspaceId}/score`);
    return r.data.data;
  },
};
