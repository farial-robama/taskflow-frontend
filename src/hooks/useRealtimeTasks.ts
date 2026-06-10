// src/hooks/useRealtimeTasks.ts
'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';
import { taskKeys } from './useTasks';
import { Task } from '@/types/task.types';

/**
 * useRealtimeTasks — subscribes to real-time task events for a workspace
 * Call this once in the Kanban or Tasks page
 */
export function useRealtimeTasks(workspaceId: string) {
  const { joinWorkspace, leaveWorkspace, onEvent } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!workspaceId) return;

    // Join the workspace room
    joinWorkspace(workspaceId);

    // Listen for task events and update the React Query cache

    const offCreated = onEvent('task:created', ({ task }: { task: Task }) => {
      queryClient.setQueriesData(
        { queryKey: taskKeys.all(workspaceId), exact: false },
        (old: any) => {
          if (!old?.tasks) return old;
          // Don't add if already exists (our own optimistic update)
          const exists = old.tasks.some((t: Task) => t._id === task._id);
          if (exists) return old;
          return {
            ...old,
            tasks: [task, ...old.tasks],
            meta: { ...old.meta, total: (old.meta?.total || 0) + 1 },
          };
        }
      );
    });

    const offUpdated = onEvent('task:updated', ({ task }: { task: Task }) => {
      // Update in list queries
      queryClient.setQueriesData(
        { queryKey: taskKeys.all(workspaceId), exact: false },
        (old: any) => {
          if (!old?.tasks) return old;
          return {
            ...old,
            tasks: old.tasks.map((t: Task) => (t._id === task._id ? task : t)),
          };
        }
      );
      // Update in detail query
      queryClient.setQueryData(taskKeys.detail(task._id), (old: any) => {
        if (!old) return old;
        return { ...old, task };
      });
    });

    const offDeleted = onEvent('task:deleted', ({ taskId }: { taskId: string }) => {
      queryClient.setQueriesData(
        { queryKey: taskKeys.all(workspaceId), exact: false },
        (old: any) => {
          if (!old?.tasks) return old;
          return {
            ...old,
            tasks: old.tasks.filter((t: Task) => t._id !== taskId),
          };
        }
      );
    });

    const offCommentAdded = onEvent('comment:added', ({ taskId, comment }: any) => {
      queryClient.setQueryData(taskKeys.detail(taskId), (old: any) => {
        if (!old) return old;
        const exists = old.comments?.some((c: any) => c._id === comment._id);
        if (exists) return old;
        return { ...old, comments: [...(old.comments || []), comment] };
      });
    });

    return () => {
      offCreated();
      offUpdated();
      offDeleted();
      offCommentAdded();
      leaveWorkspace(workspaceId);
    };
  }, [workspaceId, joinWorkspace, leaveWorkspace, onEvent, queryClient]);
}
