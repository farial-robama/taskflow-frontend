// src/components/ui/Badge.tsx
import { cn } from '@/lib/utils';

type BadgeVariant =
  | 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
  | 'todo' | 'in-progress' | 'review' | 'done'
  | 'low' | 'medium' | 'high' | 'urgent';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:     'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  primary:     'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400',
  success:     'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  warning:     'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  danger:      'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  info:        'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  // Status badges
  'todo':        'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  'in-progress': 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  'review':      'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  'done':        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
  // Priority badges
  'low':         'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400',
  'medium':      'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  'high':        'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400',
  'urgent':      'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
};

const dotColors: Record<BadgeVariant, string> = {
  default:     'bg-slate-400',
  primary:     'bg-indigo-500',
  success:     'bg-emerald-500',
  warning:     'bg-amber-500',
  danger:      'bg-red-500',
  info:        'bg-blue-500',
  'todo':      'bg-slate-400',
  'in-progress': 'bg-amber-500',
  'review':    'bg-purple-500',
  'done':      'bg-emerald-500',
  'low':       'bg-slate-400',
  'medium':    'bg-amber-500',
  'high':      'bg-orange-500',
  'urgent':    'bg-red-500',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-md',
        size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-0.5 text-xs',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])} />
      )}
      {children}
    </span>
  );
}