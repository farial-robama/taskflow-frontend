// src/components/tasks/AITaskBreakdown.tsx
'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Plus, Check, X } from 'lucide-react';
import { aiApi } from '@/lib/api/ai.api';
import { Badge } from '@/components/ui/Badge';
import { useCreateTask } from '@/hooks/useTasks';

interface Subtask {
  title: string;
  description: string;
  priority: string;
  estimatedHours: number;
  selected: boolean;
}

interface AITaskBreakdownProps {
  taskId: string;
  workspaceId: string;
  parentTask: any;
}

export function AITaskBreakdown({ taskId, workspaceId, parentTask }: AITaskBreakdownProps) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const createTask = useCreateTask(workspaceId);

  const generateBreakdown = async () => {
    setIsLoading(true);
    try {
      const result = await aiApi.breakdownTask(taskId);
      setSubtasks(result.map((s) => ({ ...s, selected: true })));
      setIsOpen(true);
    } catch (err: any) {
      alert(err.message || 'Failed to generate breakdown');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSubtask = (i: number) => {
    setSubtasks((prev) => prev.map((s, idx) => (idx === i ? { ...s, selected: !s.selected } : s)));
  };

  const createSelectedTasks = async () => {
    const selected = subtasks.filter((s) => s.selected);
    if (selected.length === 0) return;

    setIsCreating(true);
    try {
      for (const subtask of selected) {
        await createTask.mutateAsync({
          title: subtask.title,
          description: subtask.description,
          priority: subtask.priority as any,
          workspaceId,
          status: 'todo',
          tags: [parentTask.title.slice(0, 20).replace(/\s+/g, '-').toLowerCase()],
        });
      }
      setIsOpen(false);
      setSubtasks([]);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/50 dark:bg-purple-500/5 overflow-hidden">
      <button
        onClick={isOpen ? () => setIsOpen(false) : generateBreakdown}
        disabled={isLoading}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-purple-100/50 dark:hover:bg-purple-500/10 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-purple-600 flex items-center justify-center">
            {isLoading ? (
              <Loader2 size={13} className="animate-spin text-white" />
            ) : (
              <Sparkles size={13} className="text-white" />
            )}
          </div>
          <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
            AI Task Breakdown
          </span>
        </div>
        {!isLoading && (
          <span className="text-xs text-purple-500 bg-purple-100 dark:bg-purple-500/20 px-2 py-0.5 rounded-full">
            {isOpen ? 'Hide' : 'Generate subtasks'}
          </span>
        )}
      </button>

      {isOpen && subtasks.length > 0 && (
        <div className="px-4 pb-4 space-y-3">
          <p className="text-xs text-purple-600 dark:text-purple-400 mb-3">
            Select subtasks to create ({subtasks.filter((s) => s.selected).length} selected)
          </p>

          {subtasks.map((subtask, i) => (
            <div
              key={i}
              onClick={() => toggleSubtask(i)}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                subtask.selected
                  ? 'border-purple-300 dark:border-purple-500 bg-white dark:bg-slate-800'
                  : 'border-transparent bg-purple-100/50 dark:bg-purple-500/5 opacity-60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-5 h-5 rounded shrink-0 mt-0.5 flex items-center justify-center border-2 transition-colors ${
                    subtask.selected
                      ? 'border-purple-500 bg-purple-500'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {subtask.selected && <Check size={11} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                      {subtask.title}
                    </p>
                    <Badge variant={subtask.priority as any} size="sm">
                      {subtask.priority}
                    </Badge>
                    <span className="text-xs text-slate-400">~{subtask.estimatedHours}h</span>
                  </div>
                  {subtask.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {subtask.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="flex gap-2 pt-2">
            <button
              onClick={createSelectedTasks}
              disabled={isCreating || subtasks.filter((s) => s.selected).length === 0}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {isCreating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              Create {subtasks.filter((s) => s.selected).length} Task
              {subtasks.filter((s) => s.selected).length !== 1 ? 's' : ''}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-500/20 text-slate-500 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
