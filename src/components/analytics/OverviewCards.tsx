// src/components/analytics/OverviewCards.tsx
import {
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Clock,
  AlertTriangle,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

interface OverviewCardsProps {
  data?: {
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    completionRate: number;
    tasksCreatedThisWeek: number;
    tasksCompletedThisWeek: number;
    createdTrend: number;
    completedTrend: number;
  };
  isLoading: boolean;
}

export function OverviewCards({ data, isLoading }: OverviewCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-5 space-y-3 animate-pulse">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Tasks',
      value: data?.totalTasks ?? 0,
      icon: BarChart3,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10',
      trend: null,
    },
    {
      label: 'Completed',
      value: data?.completedTasks ?? 0,
      icon: CheckCircle,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10',
      trend: data?.completedTrend,
      trendLabel: 'vs last week',
    },
    {
      label: 'Completion Rate',
      value: `${data?.completionRate ?? 0}%`,
      icon: TrendingUp,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-500/10',
      trend: null,
    },
    {
      label: 'Overdue',
      value: data?.overdueTasks ?? 0,
      icon: AlertTriangle,
      color: 'text-red-500 bg-red-50 dark:bg-red-500/10',
      trend: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color, trend, trendLabel }) => (
        <div key={label} className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {label}
            </p>
            <div className={cn('p-2 rounded-lg', color.split(' ').slice(1).join(' '))}>
              <Icon size={16} className={color.split(' ')[0]} />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{value}</p>
          {trend !== null && trend !== undefined && (
            <div
              className={cn(
                'flex items-center gap-1 text-xs font-medium',
                trend >= 0 ? 'text-emerald-600' : 'text-red-500'
              )}
            >
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend)}% {trendLabel}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
