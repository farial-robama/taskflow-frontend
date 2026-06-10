// src/hooks/useFileUpload.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api/client';
import { taskKeys } from './useTasks';
import toast from 'react-hot-toast';

export function useUploadAttachment(taskId: string, workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post(`/uploads/tasks/${taskId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / (e.total || 1));
          // Optionally update progress state
        },
      });
      return response.data.data.attachment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
      toast.success('File uploaded');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error?.message || 'Upload failed');
    },
  });
}

export function useDeleteAttachment(taskId: string, workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (publicId: string) => {
      await apiClient.delete(`/uploads/tasks/${taskId}/${encodeURIComponent(publicId)}`);
      return publicId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
      toast.success('Attachment deleted');
    },
    onError: () => toast.error('Failed to delete attachment'),
  });
}
