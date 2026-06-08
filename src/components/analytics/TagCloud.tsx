// src/components/analytics/TagCloud.tsx
'use client';

import { Skeleton } from '@/components/ui/Skeleton';

export function TagCloud({ data, isLoading }: { data: any[]; isLoading: boolean }) {
  const max = data[0]?.count || 1;

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-4">
        Popular Tags
      </h3>
      {isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : data.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">No tags used yet</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {data.map(({ tag, count }) => {
            const size = 0.75 + (count / max) * 0.5; // Scale from 0.75 to 1.25rem
            const opacity = 0.4 + (count / max) * 0.6;
            return (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium cursor-default transition-all hover:bg-indigo-100"
                style={{ fontSize: `${size}rem`, opacity }}
                title={`${count} tasks`}
              >
                #{tag}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}