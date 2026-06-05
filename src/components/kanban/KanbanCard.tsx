// src/components/kanban/KanbanCard.tsx
'use client';

import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { useRouter } from 'next/navigation';
import { Calendar, Paperclip, MoreHorizontal, Pencil, Trash2, GripVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { Task } from '@/types/task.types';
import { Badge } from '@/components/ui/Badge';
import { AvatarGroup } from '@/components/ui/Avatar';
import { TaskFormModal } from '@/components/tasks/TaskFormModal';
import { useDeleteTask } from '@/hooks/useTasks';
import { formatDate, isOverdue, cn } from '@/lib/utils';

interface KanbanCardProps {
  task: Task;
  index: number;
  workspaceId: string;
}

export function KanbanCard({ task, index, workspaceId }: KanbanCardProps) {
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const deleteTask = useDeleteTask(workspaceId);
  const overdue = isOverdue(task.deadline, task.status);

  return (
    <>
      <Draggable draggableId={task._id} index={index}>
        {(provided, snapshot) => (
          <motion.div
            ref={provided.innerRef}
            {...provided.draggableProps}
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{
              y: -2,
              transition: { duration: 0.15 },
            }}
            className={cn(
              'group relative bg-white dark:bg-slate-800',
              'border border-slate-200 dark:border-slate-700',
              'rounded-xl p-3 cursor-pointer',
              'transition-all duration-150',
              snapshot.isDragging
                ? 'shadow-xl ring-2 ring-indigo-400/50 rotate-1 scale-[1.02] opacity-90'
                : 'shadow-card hover:shadow-card-hover'
            )}
            onClick={() => router.push(`/tasks/${task._id}`)}
          >
            {/* Drag handle — only visible on hover */}
            <div
              {...provided.dragHandleProps}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              onClick={(e) => e.stopPropagation()}
            >
              <GripVertical size={14} className="text-slate-300 dark:text-slate-600" />
            </div>

            {/* Card actions menu */}
            <div
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((p) => !p)}
                  className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
                >
                  <MoreHorizontal size={14} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-dropdown py-1 z-20 animate-scale-in">
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                      onClick={() => {
                        setShowEditModal(true);
                        setMenuOpen(false);
                      }}
                    >
                      <Pencil size={12} /> Edit task
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                      onClick={() => {
                        deleteTask.mutate(task._id);
                        setMenuOpen(false);
                      }}
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Priority badge */}
            <div className="flex items-center gap-2 mb-2.5">
              <Badge variant={task.priority} dot size="sm">
                {task.priority}
              </Badge>
            </div>

            {/* Title */}
            <h4
              className={cn(
                'text-sm font-medium leading-snug pr-4 mb-2',
                task.status === 'done'
                  ? 'line-through text-slate-400'
                  : 'text-slate-800 dark:text-slate-100'
              )}
            >
              {task.title}
            </h4>

            {/* Description preview */}
            {task.description && (
              <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2 mb-2.5">
                {task.description}
              </p>
            )}

            {/* Tags */}
            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2.5">
                {task.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
                {task.tags.length > 2 && (
                  <span className="px-1.5 py-0.5 text-[11px] rounded bg-slate-100 dark:bg-slate-700 text-slate-400">
                    +{task.tags.length - 2}
                  </span>
                )}
              </div>
            )}

            {/* Footer row: assignees + deadline + attachments */}
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-700">
              {task.assignees.length > 0 ? (
                <AvatarGroup users={task.assignees} max={3} size="xs" />
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                {task.attachments.length > 0 && (
                  <span className="flex items-center gap-0.5 text-[11px] text-slate-400">
                    <Paperclip size={10} />
                    {task.attachments.length}
                  </span>
                )}

                {task.deadline && (
                  <span
                    className={cn(
                      'flex items-center gap-1 text-[11px]',
                      overdue ? 'text-red-500 font-medium' : 'text-slate-400'
                    )}
                  >
                    <Calendar size={10} />
                    {formatDate(task.deadline)}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </Draggable>

      {showEditModal && (
        <TaskFormModal
          workspaceId={workspaceId}
          task={task}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
}
