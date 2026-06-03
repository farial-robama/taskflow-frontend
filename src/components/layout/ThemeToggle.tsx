// src/components/layout/ThemeToggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: 'light',  icon: Sun,     label: 'Light mode'  },
    { value: 'dark',   icon: Moon,    label: 'Dark mode'   },
    { value: 'system', icon: Monitor, label: 'System theme' },
  ] as const;

  return (
    <div className="flex items-center p-1 gap-0.5 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          title={label}
          className={cn(
            'p-1.5 rounded-md transition-all duration-150',
            'hover:bg-white dark:hover:bg-slate-600',
            theme === value
              ? 'bg-white dark:bg-slate-600 shadow-sm text-indigo-600 dark:text-indigo-400'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
          )}
          aria-label={label}
        >
          <Icon size={14} />
        </button>
      ))}
    </div>
  );
}