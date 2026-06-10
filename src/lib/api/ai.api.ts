// src/lib/api/ai.api.ts
import apiClient from './client';

export const aiApi = {
  summarizeTask: async (taskId: string): Promise<string> => {
    const r = await apiClient.post(`/ai/summarize/${taskId}`);
    return r.data.data.summary;
  },

  suggestPriority: async (
    title: string,
    description: string
  ): Promise<{
    priority: string;
    reasoning: string;
    confidence: number;
  }> => {
    const r = await apiClient.post('/ai/suggest-priority', { title, description });
    return r.data.data;
  },

  breakdownTask: async (
    taskId: string
  ): Promise<
    Array<{
      title: string;
      description: string;
      priority: string;
      estimatedHours: number;
    }>
  > => {
    const r = await apiClient.post(`/ai/breakdown/${taskId}`);
    return r.data.data.subtasks;
  },

  getProductivitySuggestions: async (stats: object): Promise<string[]> => {
    const r = await apiClient.post('/ai/productivity-suggestions', { stats });
    return r.data.data.suggestions;
  },
};
