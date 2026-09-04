// src/app/(dashboard)/kanban/page.tsx
'use client';

import { useWorkspace } from '@/hooks/useWorkspace';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { NoWorkspaceState } from '@/components/workspace/NoWorkspaceState';
import { SkeletonTaskCard } from '@/components/ui/Skeleton';

export default function KanbanPage() {
  const { workspaceId, isLoading, isError, refetch } = useWorkspace();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Kanban Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Drag tasks between columns to update status
          </p>
        </div>
      </div>

      {/* Board — takes remaining height, scrolls horizontally */}
      <div className="flex-1 overflow-x-auto pb-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <SkeletonTaskCard key={i} />
            ))}
          </div>
        ) : !workspaceId || isError ? (
          <NoWorkspaceState onRetry={refetch} />
        ) : (
          <KanbanBoard workspaceId={workspaceId} />
        )}
      </div>
    </div>
  );
}