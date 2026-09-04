// src/lib/api/workspace.api.ts
import apiClient from './client';
import { Workspace, WorkspaceSettingsInput } from '@/types/workspace.types';

export const workspaceApi = {
  getMyWorkspaces: async (): Promise<Workspace[]> => {
    const response = await apiClient.get<{ data: { workspaces: Workspace[] } }>('/workspaces');
    return response.data.data.workspaces;
  },

  getWorkspace: async (workspaceId: string): Promise<Workspace> => {
    const response = await apiClient.get<{ data: { workspace: Workspace } }>(
      `/workspaces/${workspaceId}`
    );
    return response.data.data.workspace;
  },

  updateWorkspace: async (
    workspaceId: string,
    data: WorkspaceSettingsInput
  ): Promise<Workspace> => {
    const response = await apiClient.patch<{ data: { workspace: Workspace } }>(
      `/workspaces/${workspaceId}`,
      data
    );
    return response.data.data.workspace;
  },

  deleteWorkspace: async (workspaceId: string): Promise<void> => {
    await apiClient.delete(`/workspaces/${workspaceId}`);
  },

  // Also used for "leave workspace" by passing the caller's own userId
  removeMember: async (workspaceId: string, userId: string): Promise<void> => {
    await apiClient.delete(`/workspaces/${workspaceId}/members/${userId}`);
  },
};