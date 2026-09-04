// src/types/workspace.types.ts

export interface WorkspaceMemberUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string | null;
}

export interface WorkspaceMember {
  user: WorkspaceMemberUser;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

export interface Workspace {
  _id: string;
  name: string;
  description: string;
  // POST /workspaces returns owner as a raw id (not populated);
  // GET /workspaces and GET /workspaces/:id return it populated.
  owner: string | WorkspaceMemberUser;
  members: WorkspaceMember[];
  inviteCode: string;
  color: string;
  icon: string;
  isPersonal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceSettingsInput {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
}