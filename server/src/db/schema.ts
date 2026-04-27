import { pgTable, serial, text, timestamp, jsonb, boolean, integer, varchar } from 'drizzle-orm/pg-core';

// USERS TABLE
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// WORKSPACES TABLE (Personal, Team, Organization)
export const workspaces = pgTable('workspaces', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 20 }).notNull().default('personal'), // 'personal' | 'team' | 'organization'
  description: text('description'),
  ownerId: integer('owner_id').references(() => users.id).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// WORKSPACE MEMBERS (for Team and Organization)
export const workspaceMembers = pgTable('workspace_members', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').references(() => workspaces.id).notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  role: varchar('role', { length: 20 }).notNull().default('member'), // 'owner' | 'admin' | 'editor' | 'viewer'
  invitedBy: integer('invited_by').references(() => users.id),
  joinedAt: timestamp('joined_at').defaultNow(),
});

// GOALS/PROJECTS TABLE
export const goals = pgTable('goals', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').references(() => workspaces.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 30 }).default('not_started'), // 'not_started' | 'in_progress' | 'done' | 'on_hold'
  priority: varchar('priority', { length: 20 }).default('medium'), // 'low' | 'medium' | 'high' | 'urgent'
  health: varchar('health', { length: 20 }).default('stable'), // 'stable' | 'at_risk' | 'delayed'
  dueDate: timestamp('due_date'),
  ownerId: integer('owner_id').references(() => users.id).notNull(),
  progress: integer('progress').default(0), // 0-100 percentage
  isArchived: boolean('is_archived').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// KANBAN COLUMNS TABLE
export const kanbanColumns = pgTable('kanban_columns', {
  id: serial('id').primaryKey(),
  goalId: integer('goal_id').references(() => goals.id).notNull(),
  title: varchar('title', { length: 100 }).notNull(),
  color: varchar('color', { length: 7 }).default('#94a3b8'),
  position: integer('position').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// TASKS TABLE (Kanban cards)
export const tasks = pgTable('tasks', {
  id: serial('id').primaryKey(),
  goalId: integer('goal_id').references(() => goals.id).notNull(),
  columnId: integer('column_id').references(() => kanbanColumns.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 20 }).default('todo'),
  priority: varchar('priority', { length: 20 }),
  taskType: varchar('task_type', { length: 20 }).default('feature'),
  storyPoints: integer('story_points').default(0),
  assigneeId: integer('assignee_id').references(() => users.id),
  dueDate: timestamp('due_date'),
  position: integer('position').notNull().default(0),
  labels: jsonb('labels').$type<string[]>().default([]),
  checklist: jsonb('checklist').default([]), // For Subtasks
  isArchived: boolean('is_archived').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// BOARDS TABLE (Whiteboard)
export const boards = pgTable('boards', {
  id: serial('id').primaryKey(),
  title: text('title').notNull().default('Untitled Board'),
  workspaceId: integer('workspace_id').references(() => workspaces.id),
  ownerId: integer('owner_id').references(() => users.id).notNull(),
  content: jsonb('content').default([]), // Stores Konva shapes
  thumbnail: text('thumbnail'), // Base64 or URL
  isPublic: boolean('is_public').default(false),
  isArchived: boolean('is_archived').default(false),
  lastEdited: timestamp('last_edited').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
});

// BOARD PERMISSIONS TABLE (for simple sharing)
export const boardPermissions = pgTable('board_permissions', {
  id: serial('id').primaryKey(),
  boardId: integer('board_id').references(() => boards.id).notNull(),
  email: text('email').notNull(),
  userId: integer('user_id').references(() => users.id),
  permission: text('permission').notNull().default('view'), // 'view' or 'edit'
  createdAt: timestamp('created_at').defaultNow(),
});

// TASK COMMENTS TABLE
export const taskComments = pgTable('task_comments', {
  id: serial('id').primaryKey(),
  taskId: integer('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// WORKSPACE INVITES TABLE
export const workspaceInvites = pgTable('workspace_invites', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').references(() => workspaces.id, { onDelete: 'cascade' }).notNull(),
  token: varchar('token', { length: 64 }).notNull().unique(),
  role: varchar('role', { length: 20 }).notNull().default('editor'), // role assigned on join
  invitedBy: integer('invited_by').references(() => users.id).notNull(),
  maxUses: integer('max_uses'), // null = unlimited
  useCount: integer('use_count').notNull().default(0),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// ACTIVITIES TABLE (Audit Log / Recent Activity)
export const activities = pgTable('activities', {
  id: serial('id').primaryKey(),
  workspaceId: integer('workspace_id').references(() => workspaces.id).notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  action: varchar('action', { length: 255 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }).notNull(), // 'goal', 'task', 'board', 'workspace'
  entityId: integer('entity_id').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow(),
});

// TYPE EXPORTS
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;
export type WorkspaceMember = typeof workspaceMembers.$inferSelect;
export type NewWorkspaceMember = typeof workspaceMembers.$inferInsert;
export type Goal = typeof goals.$inferSelect;
export type NewGoal = typeof goals.$inferInsert;
export type KanbanColumn = typeof kanbanColumns.$inferSelect;
export type NewKanbanColumn = typeof kanbanColumns.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type Board = typeof boards.$inferSelect;
export type NewBoard = typeof boards.$inferInsert;
export type BoardPermission = typeof boardPermissions.$inferSelect;
export type NewBoardPermission = typeof boardPermissions.$inferInsert;
export type TaskComment = typeof taskComments.$inferSelect;
export type NewTaskComment = typeof taskComments.$inferInsert;
export type WorkspaceInvite = typeof workspaceInvites.$inferSelect;
export type NewWorkspaceInvite = typeof workspaceInvites.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type NewActivity = typeof activities.$inferInsert;

