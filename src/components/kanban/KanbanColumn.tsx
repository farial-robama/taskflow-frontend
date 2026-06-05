// src/components/kanban/KanbanColumn.tsx
'use client';

import { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { Task, TaskStatus } from '@/types/task.types';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

interface ColumnConfig {
  id: TaskStatus;
  label: string;
  color: string;
  dotColor: string;
}

interface KanbanColumnProps {
  column: ColumnConfig;
  tasks: Task[];
  workspaceId: string;
  isDraggingOver: boolean;
}

export function KanbanColumn({ column, tasks, workspaceId }: KanbanColumnProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="w-72 shrink-0 flex flex-col max-h-full">
        {/* Column Header */}
        <div
          className={cn(
            'flex items-center justify-between px-3 py-2.5 mb-2',
            'bg-white dark:bg-slate-800',
            'border border-slate-200 dark:border-slate-700',
            'border-t-[3px] rounded-xl',
            column.color
          )}
        >
          <div className="flex items-center gap-2">
            <span className={cn('w-2 h-2 rounded-full', column.dotColor)} />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {column.label}
            </h3>
            <span className="ml-1 min-w-[20px] h-5 px-1.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs font-medium rounded-full flex items-center justify-center">
              {tasks.length}
            </span>
          </div>

          {/* Add task button */}
          <button
            onClick={() => setShowModal(true)}
            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-indigo-500 transition-colors"
            title={`Add task to ${column.label}`}
          >
            <Plus size={15} />
          </button>
        </div>

        {/* Droppable area */}
        <Droppable droppableId={column.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                'flex-1 overflow-y-auto rounded-xl p-2 space-y-2 transition-colors duration-200',
                'min-h-[120px]',
                snapshot.isDraggingOver
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 ring-2 ring-indigo-400/40 ring-inset'
                  : 'bg-slate-100/60 dark:bg-slate-800/30'
              )}
            >
              <AnimatePresence mode="popLayout">
                {tasks.map((task, index) => (
                  <motion.div
                    key={task._id}
                    layout
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.15,
                      delay: index * 0.03,
                    }}
                  >
                    <KanbanCard task={task} index={index} workspaceId={workspaceId} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Placeholder keeps correct spacing during drag */}
              {provided.placeholder}

              {/* Empty state */}
              {tasks.length === 0 && !snapshot.isDraggingOver && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center mb-2">
                    <Plus size={18} className="text-slate-400" />
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Drop tasks here or{' '}
                    <button
                      onClick={() => setShowModal(true)}
                      className="text-indigo-500 hover:underline"
                    >
                      create one
                    </button>
                  </p>
                </div>
              )}
            </div>
          )}
        </Droppable>
      </div>

      {/* Create task modal with default status */}
      {showModal && (
        <TaskFormModal
          workspaceId={workspaceId}
          defaultStatus={column.id}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
