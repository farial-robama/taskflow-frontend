// src/app/(dashboard)/tasks/page.tsx
'use client';

import { useState, useCallback } from 'react';
import { Plus, LayoutList, LayoutGrid } from 'lucide-react';
import { useTasks } from '@/hooks/useTasks';
import { useWorkspace } from '@/hooks/useWorkspace';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskFiltersBar } from '@/components/tasks/TaskFiltersBar';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { Button } from '@/components/ui';
import { SkeletonTaskCard } from '@/components/ui/Skeleton';
import { NoWorkspaceState } from '@/components/workspace/NoWorkspaceState';
import { useDebounce } from '@/hooks/useDebounce';
import type { TaskFilters } from '@/types/task.types';

export default function TasksPage() {
  const {
    workspaceId,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError,
    refetch: refetchWorkspace,
  } = useWorkspace();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [filters, setFilters] = useState<Omit<TaskFilters, 'workspaceId'>>({
    page: 1,
    limit: 20,
  });
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 400);

  // NOTE: this fires once with workspaceId '' during the brief window before
  // useWorkspace resolves. We never render tasksQuery's result in that window
  // (see the early returns below), so the throwaway request is harmless.
  const tasksQuery = useTasks({
    ...filters,
    workspaceId: workspaceId ?? '',
    search: debouncedSearch,
  });

  const handleFilterChange = useCallback((newFilters: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  }, []);

  if (isWorkspaceLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <SkeletonTaskCard key={i} />
        ))}
      </div>
    );
  }

  if (!workspaceId || isWorkspaceError) {
    return <NoWorkspaceState onRetry={refetchWorkspace} />;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {tasksQuery.data?.meta?.total ?? 0} tasks total
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            {(
              [
                ['list', LayoutList],
                ['grid', LayoutGrid],
              ] as const
            ).map(([mode, Icon]) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-2 transition-colors ${
                  viewMode === mode
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
          <Button leftIcon={<Plus size={16} />} onClick={() => setShowCreateModal(true)}>
            New Task
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <TaskFiltersBar
        filters={{ ...filters, workspaceId }}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        onFilterChange={handleFilterChange}
      />

      {/* Task list */}
      {tasksQuery.isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <SkeletonTaskCard key={i} />
          ))}
        </div>
      ) : tasksQuery.isError ? (
        <div className="text-center py-16 text-slate-500">
          <p>Failed to load tasks. Please try again.</p>
          <Button variant="outline" className="mt-3" onClick={() => tasksQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : (tasksQuery.data?.tasks?.length ?? 0) === 0 ? (
        <EmptyTasksState onCreateClick={() => setShowCreateModal(true)} />
      ) : (
        <>
          <TaskList
            tasks={tasksQuery.data?.tasks ?? []}
            viewMode={viewMode}
            workspaceId={workspaceId}
          />
          {/* Pagination */}
          {(tasksQuery.data?.meta?.totalPages ?? 1) > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!tasksQuery.data?.meta?.hasPrevPage}
                onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) - 1 }))}
              >
                Previous
              </Button>
              <span className="flex items-center px-3 text-sm text-slate-500">
                Page {filters.page} of {tasksQuery.data?.meta?.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!tasksQuery.data?.meta?.hasNextPage}
                onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) + 1 }))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Create task modal */}
      {showCreateModal && (
        <TaskFormModal workspaceId={workspaceId} onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}

function EmptyTasksState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Plus size={28} className="text-indigo-500" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">No tasks yet</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        Create your first task to get started
      </p>
      <Button onClick={onCreateClick}>Create Task</Button>
    </div>
  );
}