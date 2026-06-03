// src/components/dashboard/StatCard.tsx
'use client';

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type CardColor = 'indigo' | 'amber' | 'emerald' | 'red' | 'blue' | 'purple';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: CardColor;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
}

const colorConfig: Record<CardColor, { icon: string; bg: string; ring: string }> = {
  indigo:  { icon: 'text-indigo-600 dark:text-indigo-400',  bg: 'bg-indigo-50 dark:bg-indigo-500/10',  ring: 'ring-indigo-200 dark:ring-indigo-500/20'  },
  amber:   { icon: 'text-amber-600 dark:text-amber-400',   bg: 'bg-amber-50 dark:bg-amber-500/10',    ring: 'ring-amber-200 dark:ring-amber-500/20'    },
  emerald: { icon: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', ring: 'ring-emerald-200 dark:ring-emerald-500/20' },
  red:     { icon: 'text-red-600 dark:text-red-400',      bg: 'bg-red-50 dark:bg-red-500/10',        ring: 'ring-red-200 dark:ring-red-500/20'        },
  blue:    { icon: 'text-blue-600 dark:text-blue-400',    bg: 'bg-blue-50 dark:bg-blue-500/10',      ring: 'ring-blue-200 dark:ring-blue-500/20'      },
  purple:  { icon: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/10',  ring: 'ring-purple-200 dark:ring-purple-500/20'  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  color = 'indigo',
  trend,
}: StatCardProps) {
  const colors = colorConfig[color];

  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            {title}
          </p>
        </div>
        {/* Icon box */}
        <div className={cn('p-2 rounded-lg ring-1', colors.bg, colors.ring)}>
          <Icon size={18} className={colors.icon} />
        </div>
      </div>

      {/* Value */}
      <p className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
        {value}
      </p>

      {/* Trend */}
      {trend && (
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'flex items-center gap-0.5 text-xs font-medium',
              trend.isPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-500 dark:text-red-400'
            )}
          >
            {trend.isPositive ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {trend.value}%
          </span>
          <span className="text-xs text-slate-400">{trend.label}</span>
        </div>
      )}
    </div>
  );
}