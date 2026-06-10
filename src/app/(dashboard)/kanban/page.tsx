// src/app/(dashboard)/kanban/page.tsx
'use client';

import { useState } from 'react';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';

const WORKSPACE_ID = 'YOUR_WORKSPACE_ID'; // Will be dynamic in Phase 6

export default function KanbanPage() {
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
        <KanbanBoard workspaceId={WORKSPACE_ID} />
      </div>
    </div>
  );
}
