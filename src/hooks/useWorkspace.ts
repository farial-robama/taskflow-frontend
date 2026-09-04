// src/hooks/useWorkspace.ts
'use client';

import { useQuery } from '@tanstack/react-query';
import { workspaceApi } from '@/lib/api/workspace.api';

/**
 * useWorkspace — resolves the "current" workspace for pages that used to
 * hardcode WORKSPACE_ID ('YOUR_WORKSPACE_ID').
 *
 * There's no workspace switcher yet, so "current" means: the user's personal
 * workspace if they have one, otherwise their first workspace.
 *
 * Accounts created before workspace auto-provisioning existed may still have
 * zero workspaces — callers MUST handle `workspaceId` being undefined (show
 * a NoWorkspaceState or similar) rather than assuming it's always present.
 */
export function useWorkspace() {
  const query = useQuery({
    queryKey: ['workspaces', 'mine'],
    queryFn: workspaceApi.getMyWorkspaces,
    staleTime: 5 * 60 * 1000,
  });

  const workspaces = query.data ?? [];
  const workspace = workspaces.find((w) => w.isPersonal) ?? workspaces[0];

  return {
    workspace,
    workspaceId: workspace?._id,
    workspaces,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}