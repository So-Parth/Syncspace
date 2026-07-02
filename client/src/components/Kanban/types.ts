export type { Project, Task as KanbanTask, Workspace } from '../../services/store';

export interface WorkspaceMember {
  userId: number;
  userName: string;
  userEmail: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
}

export interface WorkspaceInvite {
  token: string;
}
