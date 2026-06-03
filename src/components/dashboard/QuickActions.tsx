// src/components/dashboard/QuickActions.tsx
'use client';

import Link from 'next/link';
import { Plus, Kanban, Users, FileText, ArrowRight } from 'lucide-react';

const actions = [
  {
    label: 'Create Task',
    icon: Plus,
    href: '/tasks?new=true',
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400',
  },
  {
    label: 'Kanban Board',
    icon: Kanban,
    href: '/kanban',
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400',
  },
  {
    label: 'Invite Members',
    icon: Users,
    href: '/team',
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
  },
  {
    label: 'View Reports',
    icon: FileText,
    href: '/analytics',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400',
  },
];

export function QuickActions() {
  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm">
        Quick Actions
      </h3>

      <div className="space-y-2">
        {actions.map(({ label, icon: Icon, href, color }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
          >
            <div className={`p-2 rounded-lg ${color}`}>
              <Icon size={16} />
            </div>
            <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
            <ArrowRight
              size={14}
              className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition-colors"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}