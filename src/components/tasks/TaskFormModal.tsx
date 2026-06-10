// src/components/tasks/TaskFormModal.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Calendar, Tag, AlertCircle } from 'lucide-react';
import { Button, Input, Badge } from '@/components/ui';
import { useCreateTask, useUpdateTask } from '@/hooks/useTasks';
import { Task, CreateTaskInput } from '@/types/task.types';
import { AIPrioritySuggester } from '@/components/tasks/AIPrioritySuggester';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(10000).optional(),
  status: z.enum(['todo', 'in-progress', 'review', 'done']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  deadline: z.string().optional().nullable(),
  tags: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface TaskFormModalProps {
  workspaceId: string;
  task?: Task; // If provided, we're editing
  defaultStatus?: string;
  onClose: () => void;
}

export function TaskFormModal({ workspaceId, task, defaultStatus, onClose }: TaskFormModalProps) {
  const isEditing = !!task;
  const createTask = useCreateTask(workspaceId);
  const updateTask = useUpdateTask(workspaceId);
  const overlayRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: (task?.status || defaultStatus || 'todo') as any,
      priority: task?.priority || 'medium',
      deadline: task?.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      tags: task?.tags.join(', ') || '',
    },
  });

  const watchedTitle = useWatch({
    control,
    name: 'title',
  });

  const watchedDescription = useWatch({
    control,
    name: 'description',
  });

  const watchedPriority = useWatch({
    control,
    name: 'priority',
  });

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const onSubmit = async (data: FormData) => {
    const tags = data.tags
      ? data.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    if (isEditing) {
      updateTask.mutate(
        {
          id: task._id,
          data: {
            title: data.title,
            description: data.description,
            status: data.status,
            priority: data.priority,
            deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
            tags,
          },
        },
        { onSuccess: onClose }
      );
    } else {
      createTask.mutate(
        {
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          workspaceId,
          deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
          tags,
        },
        { onSuccess: onClose }
      );
    }
  };

  const isLoading = createTask.isPending || updateTask.isPending;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-modal animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              {...register('title')}
              placeholder="What needs to be done?"
              autoFocus
              className="input-base"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              {...register('description')}
              placeholder="Add more details about this task..."
              rows={3}
              className="input-base resize-none"
            />
          </div>

          {/* Status + Priority row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select {...register('status')} className="input-base">
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>

              <select {...register('priority')} className="input-base">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>

              {watchedTitle?.trim().length >= 5 && (
                <div className="mt-3">
                  <AIPrioritySuggester
                    title={watchedTitle}
                    description={watchedDescription || ''}
                    currentPriority={watchedPriority}
                    onAccept={(priority) => setValue('priority', priority as FormData['priority'])}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Calendar size={14} className="inline mr-1.5" />
              Deadline
            </label>
            <input type="date" {...register('deadline')} className="input-base" />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Tag size={14} className="inline mr-1.5" />
              Tags <span className="text-slate-400 font-normal">(comma-separated)</span>
            </label>
            <input
              {...register('tags')}
              placeholder="design, frontend, bug..."
              className="input-base"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
