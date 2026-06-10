// src/components/tasks/TaskList.tsx
'use client';

import Link from 'next/link';
import { Task } from '@/types/task.types';
import { Badge } from '@/components/ui/Badge';
import { AvatarGroup } from '@/components/ui/Avatar';
import { formatDate, isOverdue, cn } from '@/lib/utils';
import { Calendar, MessageSquare, Paperclip, MoreHorizontal, Trash2, Pencil } from 'lucide-react';
import { useDeleteTask } from '@/hooks/useTasks';
import { useState, useRef, useEffect } from 'react';

interface TaskListProps {
  tasks: Task[];
  viewMode: 'list' | 'grid';
  workspaceId: string;
}

export function TaskList({ tasks, viewMode, workspaceId }: TaskListProps) {
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <TaskCard key={task._id} task={task} workspaceId={workspaceId} />
        ))}
      </div>
    );
  }

  return (
    <div className="card overflow-hidden divide-y divide-slate-200 dark:divide-slate-700">
      {tasks.map((task) => (
        <TaskRow key={task._id} task={task} workspaceId={workspaceId} />
      ))}
    </div>
  );
}

// ─── LIST ROW ────────────────────────────────────────────────────
function TaskRow({ task, workspaceId }: { task: Task; workspaceId: string }) {
  const overdue = isOverdue(task.deadline, task.status);
  const deleteTask = useDeleteTask(workspaceId);

  return (
    <div className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
      {/* Status dot */}
      <div
        className={cn(
          'w-2 h-2 rounded-full shrink-0',
          {
            todo: 'bg-slate-300',
            'in-progress': 'bg-amber-400',
            review: 'bg-purple-400',
            done: 'bg-emerald-500',
          }[task.status]
        )}
      />

      {/* Title */}
      <Link
        href={`/tasks/${task._id}`}
        className={cn(
          'flex-1 min-w-0 text-sm font-medium truncate hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors',
          task.status === 'done'
            ? 'line-through text-slate-400'
            : 'text-slate-800 dark:text-slate-200'
        )}
      >
        {task.title}
      </Link>

      {/* Badges */}
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        <Badge variant={task.priority}>{task.priority}</Badge>
        <Badge variant={task.status}>{task.status.replace('-', ' ')}</Badge>

        {/* Tags */}
        {task.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Assignees */}
      {task.assignees.length > 0 && <AvatarGroup users={task.assignees} max={3} size="xs" />}

      {/* Deadline */}
      {task.deadline && (
        <div
          className={cn(
            'hidden lg:flex items-center gap-1 text-xs shrink-0',
            overdue ? 'text-red-500' : 'text-slate-400'
          )}
        >
          <Calendar size={12} />
          {formatDate(task.deadline)}
        </div>
      )}

      {/* Attachment / Comment count */}
      <div className="hidden lg:flex items-center gap-3 text-xs text-slate-400 shrink-0">
        {task.attachments.length > 0 && (
          <span className="flex items-center gap-1">
            <Paperclip size={12} />
            {task.attachments.length}
          </span>
        )}
      </div>

      {/* Actions menu */}
      <TaskActionsMenu taskId={task._id} onDelete={() => deleteTask.mutate(task._id)} />
    </div>
  );
}

// ─── GRID CARD ───────────────────────────────────────────────────
function TaskCard({ task, workspaceId }: { task: Task; workspaceId: string }) {
  const overdue = isOverdue(task.deadline, task.status);
  const deleteTask = useDeleteTask(workspaceId);

  return (
    <div className="card p-4 flex flex-col gap-3 hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-start justify-between gap-2">
        <Badge variant={task.priority} dot>
          {task.priority}
        </Badge>
        <TaskActionsMenu taskId={task._id} onDelete={() => deleteTask.mutate(task._id)} />
      </div>

      <Link href={`/tasks/${task._id}`}>
        <h3
          className={cn(
            'text-sm font-semibold leading-snug hover:text-indigo-600 dark:hover:text-indigo-400',
            task.status === 'done'
              ? 'line-through text-slate-400'
              : 'text-slate-900 dark:text-white'
          )}
        >
          {task.title}
        </h3>
      </Link>

      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          {task.description}
        </p>
      )}

      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 text-xs rounded bg-slate-100 dark:bg-slate-700 text-slate-500"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-700">
        <AvatarGroup users={task.assignees} max={3} size="xs" />
        <div className="flex items-center gap-2">
          <Badge variant={task.status}>{task.status.replace('-', ' ')}</Badge>
          {task.deadline && (
            <span
              className={cn(
                'text-xs flex items-center gap-1',
                overdue ? 'text-red-500' : 'text-slate-400'
              )}
            >
              <Calendar size={11} />
              {formatDate(task.deadline)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ACTIONS MENU ────────────────────────────────────────────────
function TaskActionsMenu({ taskId, onDelete }: { taskId: string; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          setOpen((p) => !p);
        }}
        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors opacity-0 group-hover:opacity-100"
      >
        <MoreHorizontal size={16} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-dropdown py-1 z-10 animate-scale-in">
          <Link
            href={`/tasks/${taskId}`}
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            onClick={() => setOpen(false)}
          >
            <Pencil size={14} /> Edit
          </Link>
          <button
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
