// Task and Column types for Kanban
export interface KanbanTask {
  id: number;
  columnId: number;
  goalId: number;
  title: string;
  description?: string | null;
  priority?: string | null;
  assigneeId?: number | null;
  assigneeName?: string | null;
  assigneeAvatar?: string | null;
  dueDate?: string | null;
  labels?: string[];
  position: number;
  commentCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface KanbanColumn {
  id: number;
  goalId: number;
  title: string;
  color?: string | null;
  position: number;
  tasks: KanbanTask[];
}

export interface Goal {
  id: number;
  workspaceId: number;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  dueDate?: string | null;
  ownerId: number;
  progress: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Workspace {
  id: number;
  name: string;
  type: 'personal' | 'team' | 'organization';
  description?: string | null;
  ownerId: number;
  createdAt?: string;
}

export interface TaskComment {
  id: number;
  taskId: number;
  userId: number;
  content: string;
  userName: string;
  userAvatar?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkspaceMember {
  id: number;
  userId: number;
  role: string;
  joinedAt?: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
}

export interface WorkspaceInvite {
  id: number;
  workspaceId: number;
  token: string;
  role: string;
  inviteUrl: string;
  maxUses?: number | null;
  useCount: number;
  expiresAt?: string | null;
  createdAt: string;
}
