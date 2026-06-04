// src/types/task.types.ts
import { User } from './user.types';

export type TaskStatus   = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  workspace: string;
  createdBy: Pick<User, '_id' | 'name' | 'avatar'>;
  assignees: Pick<User, '_id' | 'name' | 'avatar' | 'email'>[];
  tags: string[];
  deadline: string | null;
  completedAt: string | null;
  attachments: Attachment[];
  order: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  url: string;
  publicId: string;
  filename: string;
  size: number;
  mimetype: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Comment {
  _id: string;
  task: string;
  author: Pick<User, '_id' | 'name' | 'avatar'>;
  content: string;
  mentions: Pick<User, '_id' | 'name' | 'avatar'>[];
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  workspaceId: string;
  status?: string;
  priority?: string;
  assignee?: string;
  tags?: string;
  search?: string;
  deadline?: 'overdue' | 'today' | 'week' | 'month' | 'none';
  page?: number;
  limit?: number;
  sortBy?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  workspaceId: string;
  assignees?: string[];
  tags?: string[];
  deadline?: string | null;
}

export interface UpdateTaskInput extends Partial<Omit<CreateTaskInput, 'workspaceId'>> {}