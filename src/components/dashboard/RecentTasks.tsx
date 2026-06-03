// src/components/dashboard/RecentTasks.tsx
'use client';

import Link from 'next/link';
import { CheckCircle2, Circle, Clock, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

// Placeholder data — will come from React Query in Phase 4
const mockTasks = [
  {
    _id: '1',
    title: 'Design new user onboarding flow',
    status: 'in-progress',
    priority: 'high',
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),  // 2 days from now
  },
  {
    _id: '2',
    title: 'Fix authentication bug in mobile app',
    status: 'todo',
    priority: 'urgent',
    deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),  // Yesterday (overdue)
  },
  {
    _id: '3',
    title: 'Write API documentation for v2',
    status: 'review',
    priority: 'medium',
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: '4',
    title: 'Set up CI/CD pipeline with GitHub Actions',
    status: 'done',
    priority: 'low',
    deadline: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function RecentTasks() {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm">Recent Tasks</h3>
        <Link
          href="/tasks"
          className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          View all
          <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-3">
        {mockTasks.map((task) => {
          const isOverdue =
            task.status !== 'done' && new Date(task.deadline) < new Date();

          return (
            <Link
              key={task._id}
              href={`/tasks/${task._id}`}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group"
            >
              {/* Status icon */}
              <div className="mt-0.5 shrink-0">
                {task.status === 'done' ? (
                  <CheckCircle2 size={18} className="text-emerald-500" />
                ) : (
                  <Circle size={18} className="text-slate-300 dark:text-slate-600" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium truncate ${
                    task.status === 'done'
                      ? 'line-through text-slate-400'
                      : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge variant={task.priority as any} dot>
                    {task.priority}
                  </Badge>
                  <div
                    className={`flex items-center gap-1 text-xs ${
                      isOverdue
                        ? 'text-red-500'
                        : 'text-slate-400'
                    }`}
                  >
                    <Clock size={11} />
                    {isOverdue ? 'Overdue' : formatDate(task.deadline)}
                  </div>
                </div>
              </div>

              {/* Status badge */}
              <Badge variant={task.status as any} className="shrink-0">
                {task.status.replace('-', ' ')}
              </Badge>
            </Link>
          );
        })}
      </div>
    </div>
  );
}