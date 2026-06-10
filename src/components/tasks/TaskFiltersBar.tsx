// src/components/tasks/TaskFiltersBar.tsx
'use client';

import { Search, X, ChevronDown } from 'lucide-react';
import { TaskFilters } from '@/types/task.types';
import { cn } from '@/lib/utils';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  searchValue: string;
  onSearchChange: (v: string) => void;
  onFilterChange: (f: Partial<TaskFilters>) => void;
}

const STATUS_OPTIONS = [
  { label: 'All Status', value: '' },
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Review', value: 'review' },
  { label: 'Done', value: 'done' },
];

const PRIORITY_OPTIONS = [
  { label: 'All Priority', value: '' },
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
  { label: 'Urgent', value: 'urgent' },
];

const DEADLINE_OPTIONS = [
  { label: 'Any Deadline', value: '' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Due Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
];

const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt:desc' },
  { label: 'Oldest First', value: 'createdAt:asc' },
  { label: 'Deadline (Soonest)', value: 'deadline:asc' },
  { label: 'Priority (Highest)', value: 'priority:desc' },
  { label: 'Title A-Z', value: 'title:asc' },
];

function FilterSelect({
  value,
  options,
  onChange,
  className,
}: {
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none h-9 pl-3 pr-8 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
    </div>
  );
}

export function TaskFiltersBar({
  filters,
  searchValue,
  onSearchChange,
  onFilterChange,
}: TaskFiltersBarProps) {
  const hasActiveFilters = filters.status || filters.priority || filters.deadline || searchValue;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative flex-1 min-w-48">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="search"
          placeholder="Search tasks..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
        />
      </div>

      <FilterSelect
        value={filters.status || ''}
        options={STATUS_OPTIONS}
        onChange={(v) => onFilterChange({ status: v || undefined })}
      />

      <FilterSelect
        value={filters.priority || ''}
        options={PRIORITY_OPTIONS}
        onChange={(v) => onFilterChange({ priority: v || undefined })}
      />

      <FilterSelect
        value={filters.deadline || ''}
        options={DEADLINE_OPTIONS}
        onChange={(v) => onFilterChange({ deadline: (v as any) || undefined })}
      />

      <FilterSelect
        value={filters.sortBy || 'createdAt:desc'}
        options={SORT_OPTIONS}
        onChange={(v) => onFilterChange({ sortBy: v })}
      />

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={() => {
            onSearchChange('');
            onFilterChange({
              status: undefined,
              priority: undefined,
              deadline: undefined,
              sortBy: 'createdAt:desc',
            });
          }}
          className="h-9 px-3 flex items-center gap-1.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <X size={14} /> Clear
        </button>
      )}
    </div>
  );
}
