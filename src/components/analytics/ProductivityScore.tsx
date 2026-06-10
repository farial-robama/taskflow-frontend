// src/components/analytics/ProductivityScore.tsx
'use client';

import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';
import { Zap } from 'lucide-react';

export function ProductivityScore({ data, isLoading }: { data: any; isLoading: boolean }) {
  if (isLoading)
    return (
      <div className="card p-5">
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );

  const score = data?.score ?? 0;
  const color = score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-red-500';

  const bgColor =
    score >= 80
      ? 'from-emerald-500 to-teal-500'
      : score >= 50
        ? 'from-amber-400 to-orange-500'
        : 'from-red-500 to-rose-500';

  const label =
    score >= 80
      ? 'Excellent'
      : score >= 60
        ? 'Good'
        : score >= 40
          ? 'Average'
          : 'Needs Improvement';

  // Circle circumference
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = circ - (circ * score) / 100;

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Zap size={16} className="text-amber-500" />
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
          Your Productivity Score
        </h3>
      </div>

      <div className="flex items-center gap-5">
        {/* Circular progress */}
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="8"
              className="dark:stroke-slate-700"
            />
            <circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dash}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop
                  offset="0%"
                  stopColor={score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'}
                />
                <stop
                  offset="100%"
                  stopColor={score >= 80 ? '#14b8a6' : score >= 50 ? '#f97316' : '#f43f5e'}
                />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn('text-2xl font-bold', color)}>{score}</span>
            <span className="text-[10px] text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Done this week</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {data?.completedThisWeek ?? 0}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Total assigned</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {data?.totalAssigned ?? 0}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Overdue</span>
            <span className="font-semibold text-red-500">{data?.overdueCount ?? 0}</span>
          </div>
          <div
            className={cn(
              'text-xs font-medium px-2 py-1 rounded-lg mt-2 text-center',
              color.replace('text-', 'bg-').replace('500', '100'),
              'dark:bg-opacity-20',
              color
            )}
          >
            {label}
          </div>
        </div>
      </div>
    </div>
  );
}
