// src/hooks/useTasks.ts
import {
  useQuery, useMutation, useQueryClient,
  UseQueryResult, UseMutationResult,
} from '@tanstack/react-query';
import { tasksApi } from '@/lib/api/tasks.api';
import { Task, TaskFilters, CreateTaskInput, UpdateTaskInput } from '@/types/task.types';
import toast from 'react-hot-toast';

// Query key factory — centralizes cache key management
export const taskKeys = {
  all:      (workspaceId: string)             => ['tasks', workspaceId] as const,
  filtered: (workspaceId: string, f: TaskFilters) => ['tasks', workspaceId, f] as const,
  detail:   (id: string)                      => ['tasks', 'detail', id] as const,
  stats:    (workspaceId: string)             => ['tasks', 'stats', workspaceId] as const,
};

// ─── GET ALL TASKS ────────────────────────────────────────────
export function useTasks(filters: TaskFilters): UseQueryResult<any> {
  return useQuery({
    queryKey: taskKeys.filtered(filters.workspaceId, filters),
    queryFn:  () => tasksApi.getTasks(filters),
    enabled:  !!filters.workspaceId,
    staleTime: 1000 * 30, // 30 seconds
    select: (data) => data.data,
  });
}

// ─── GET SINGLE TASK ──────────────────────────────────────────
export function useTask(taskId: string) {
  return useQuery({
    queryKey: taskKeys.detail(taskId),
    queryFn:  () => tasksApi.getTaskById(taskId),
    enabled:  !!taskId,
    staleTime: 1000 * 60, // 1 minute
  });
}

// ─── CREATE TASK ──────────────────────────────────────────────
export function useCreateTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskInput) => tasksApi.createTask(data),
    onSuccess: (newTask) => {
      // Add the new task to the cache immediately
      queryClient.setQueryData(taskKeys.all(workspaceId), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          tasks: [newTask, ...(old.tasks || [])],
          meta: { ...old.meta, total: (old.meta?.total || 0) + 1 },
        };
      });

      // Invalidate to refetch fresh data
      queryClient.invalidateQueries({ queryKey: taskKeys.all(workspaceId) });
      queryClient.invalidateQueries({ queryKey: taskKeys.stats(workspaceId) });

      toast.success('Task created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to create task');
    },
  });
}

// ─── UPDATE TASK ──────────────────────────────────────────────
export function useUpdateTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskInput }) =>
      tasksApi.updateTask(id, data),

    // OPTIMISTIC UPDATE — update UI before server confirms
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches for this task
      await queryClient.cancelQueries({ queryKey: taskKeys.detail(id) });

      // Snapshot the previous value for rollback
      const previousTask = queryClient.getQueryData(taskKeys.detail(id));

      // Optimistically update the cache
      queryClient.setQueryData(taskKeys.detail(id), (old: any) => {
        if (!old) return old;
        return { ...old, task: { ...old.task, ...data } };
      });

      return { previousTask };
    },

    onSuccess: (updatedTask) => {
      queryClient.setQueryData(taskKeys.detail(updatedTask._id), (old: any) => {
        if (!old) return old;
        return { ...old, task: updatedTask };
      });
      queryClient.invalidateQueries({ queryKey: taskKeys.all(workspaceId) });
      toast.success('Task updated');
    },

    onError: (error: any, _vars, context: any) => {
      // Roll back optimistic update
      if (context?.previousTask) {
        queryClient.setQueryData(taskKeys.detail(_vars.id), context.previousTask);
      }
      toast.error(error.response?.data?.error?.message || 'Failed to update task');
    },
  });
}

// ─── DELETE TASK ──────────────────────────────────────────────
export function useDeleteTask(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onSuccess: (deletedId) => {
      // Remove from all queries that contain this task
      queryClient.setQueriesData(
        { queryKey: taskKeys.all(workspaceId), exact: false },
        (old: any) => {
          if (!old?.tasks) return old;
          return {
            ...old,
            tasks: old.tasks.filter((t: Task) => t._id !== deletedId),
            meta: { ...old.meta, total: Math.max(0, (old.meta?.total || 1) - 1) },
          };
        }
      );
      queryClient.invalidateQueries({ queryKey: taskKeys.stats(workspaceId) });
      toast.success('Task deleted');
    },
    onError: () => toast.error('Failed to delete task'),
  });
}

// ─── ADD COMMENT ──────────────────────────────────────────────
export function useAddComment(taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ content, mentions }: { content: string; mentions?: string[] }) =>
      tasksApi.addComment(taskId, content, mentions),
    onSuccess: (newComment) => {
      queryClient.setQueryData(taskKeys.detail(taskId), (old: any) => {
        if (!old) return old;
        return { ...old, comments: [...(old.comments || []), newComment] };
      });
    },
    onError: () => toast.error('Failed to add comment'),
  });
}