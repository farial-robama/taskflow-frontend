// src/lib/api/tasks.api.ts
import apiClient from './client';
import { Task, Comment, TaskFilters, CreateTaskInput, UpdateTaskInput } from '@/types/task.types';

export const tasksApi = {
  getTasks: async (filters: TaskFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    const response = await apiClient.get(`/tasks?${params.toString()}`);
    return response.data;
  },

  getTaskById: async (id: string) => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data.data as { task: Task; comments: Comment[] };
  },

  createTask: async (data: CreateTaskInput) => {
    const response = await apiClient.post('/tasks', data);
    return response.data.data.task as Task;
  },

  updateTask: async (id: string, data: UpdateTaskInput) => {
    const response = await apiClient.patch(`/tasks/${id}`, data);
    return response.data.data.task as Task;
  },

  deleteTask: async (id: string) => {
    await apiClient.delete(`/tasks/${id}`);
    return id;
  },

  updateTaskStatus: async (id: string, status: string, order: number) => {
    const response = await apiClient.patch(`/tasks/${id}/status`, { status, order });
    return response.data.data.task as Task;
  },

  reorderTasks: async (updates: Array<{ id: string; order: number; status: string }>) => {
    await apiClient.post('/tasks/reorder', { updates });
  },

  addComment: async (taskId: string, content: string, mentions: string[] = []) => {
    const response = await apiClient.post(`/tasks/${taskId}/comments`, { content, mentions });
    return response.data.data.comment as Comment;
  },

  deleteComment: async (taskId: string, commentId: string) => {
    await apiClient.delete(`/tasks/${taskId}/comments/${commentId}`);
    return commentId;
  },

  getWorkspaceStats: async (workspaceId: string) => {
    const response = await apiClient.get(`/tasks/stats/${workspaceId}`);
    return response.data.data;
  },
};
