// src/components/kanban/KanbanBoard.tsx
'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  DragDropContext,
  DropResult,
  DragStart,
} from '@hello-pangea/dnd';
import { KanbanColumn } from './KanbanColumn';
import { useTasks } from '@/hooks/useTasks';
import { tasksApi } from '@/lib/api/tasks.api';
import { Task, TaskStatus } from '@/types/task.types';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { taskKeys } from '@/hooks/useTasks';

export const COLUMNS: {
  id: TaskStatus;
  label: string;
  color: string;
  dotColor: string;
}[] = [
  { id: 'todo',        label: 'To Do',       color: 'border-t-slate-400',   dotColor: 'bg-slate-400'   },
  { id: 'in-progress', label: 'In Progress', color: 'border-t-amber-400',   dotColor: 'bg-amber-400'   },
  { id: 'review',      label: 'Review',      color: 'border-t-purple-400',  dotColor: 'bg-purple-400'  },
  { id: 'done',        label: 'Done',        color: 'border-t-emerald-500', dotColor: 'bg-emerald-500' },
];

interface KanbanBoardProps {
  workspaceId: string;
}

export function KanbanBoard({ workspaceId }: KanbanBoardProps) {
  const queryClient  = useQueryClient();
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Fetch ALL tasks (no status filter) for the workspace
  const { data, isLoading } = useTasks({
    workspaceId,
    limit: 200, // Kanban works best with all tasks loaded
  });

  const allTasks: Task[] = data?.tasks ?? [];

  // Group tasks by status
  const columns = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      'todo': [],
      'in-progress': [],
      'review': [],
      'done': [],
    };

    allTasks.forEach((task) => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });

    // Sort each column by order
    Object.keys(grouped).forEach((status) => {
      grouped[status as TaskStatus].sort((a, b) => a.order - b.order);
    });

    return grouped;
  }, [allTasks]);

  // ─── DRAG START ──────────────────────────────────────────────
  const onDragStart = useCallback((initial: DragStart) => {
    setDraggingId(initial.draggableId);
  }, []);

  // ─── DRAG END ────────────────────────────────────────────────
  const onDragEnd = useCallback(
    async (result: DropResult) => {
      setDraggingId(null);

      const { destination, source, draggableId } = result;

      // Dropped outside any droppable
      if (!destination) return;

      // Dropped in exactly the same position
      if (
        destination.droppableId === source.droppableId &&
        destination.index === source.index
      ) return;

      const sourceStatus = source.droppableId as TaskStatus;
      const destStatus   = destination.droppableId as TaskStatus;
      const destIndex    = destination.index;

      // Get destination column tasks
      const destTasks = [...(columns[destStatus] ?? [])];

      // Remove task from source if cross-column move
      const sourceTasks =
        sourceStatus === destStatus
          ? destTasks
          : [...(columns[sourceStatus] ?? [])];

      // Find the task being dragged
      const taskBeingMoved = allTasks.find((t) => t._id === draggableId);
      if (!taskBeingMoved) return;

      // ── CALCULATE NEW ORDER ───────────────────────────────────
      // Get tasks in destination column (excluding the moved task if same column)
      const filteredDest =
        sourceStatus === destStatus
          ? destTasks.filter((t) => t._id !== draggableId)
          : destTasks;

      let newOrder: number;

      if (filteredDest.length === 0) {
        newOrder = 1000;
      } else if (destIndex === 0) {
        // Inserting at the top
        newOrder = (filteredDest[0]?.order ?? 1000) / 2;
      } else if (destIndex >= filteredDest.length) {
        // Inserting at the bottom
        newOrder = (filteredDest[filteredDest.length - 1]?.order ?? 0) + 1000;
      } else {
        // Inserting between two tasks
        const before = filteredDest[destIndex - 1]?.order ?? 0;
        const after  = filteredDest[destIndex]?.order ?? before + 2000;
        newOrder = (before + after) / 2;
      }

      // ── OPTIMISTIC UPDATE ─────────────────────────────────────
      // Update the cache immediately for instant UI feedback
      queryClient.setQueriesData(
        { queryKey: taskKeys.all(workspaceId), exact: false },
        (old: any) => {
          if (!old?.tasks) return old;
          return {
            ...old,
            tasks: old.tasks.map((t: Task) =>
              t._id === draggableId
                ? { ...t, status: destStatus, order: newOrder }
                : t
            ),
          };
        }
      );

      // ── SYNC WITH SERVER ──────────────────────────────────────
      try {
        await tasksApi.updateTaskStatus(draggableId, destStatus, newOrder);
      } catch (error) {
        // Roll back optimistic update on failure
        queryClient.invalidateQueries({ queryKey: taskKeys.all(workspaceId) });
        toast.error('Failed to move task. Please try again.');
      }
    },
    [columns, allTasks, workspaceId, queryClient]
  );

  if (isLoading) {
    return <KanbanSkeleton />;
  }

  return (
    <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex gap-4 h-full min-w-max">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={columns[col.id] ?? []}
            workspaceId={workspaceId}
            isDraggingOver={false}
          />
        ))}
      </div>
    </DragDropContext>
  );
}

// Skeleton while loading
function KanbanSkeleton() {
  return (
    <div className="flex gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="w-72 shrink-0">
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-xl mb-3 animate-pulse" />
          {[...Array(3)].map((_, j) => (
            <div key={j} className="h-28 bg-white dark:bg-slate-800 rounded-xl mb-2 animate-pulse border border-slate-200 dark:border-slate-700" />
          ))}
        </div>
      ))}
    </div>
  );
}