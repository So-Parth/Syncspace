import { pgTable, serial, text, timestamp, jsonb, boolean, integer } from 'drizzle-orm/pg-core';

// USERS TABLE
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// BOARDS TABLE
export const boards = pgTable('boards', {
  id: serial('id').primaryKey(),
  title: text('title').notNull().default('Untitled Board'),
  ownerId: integer('owner_id').references(() => users.id).notNull(),
  content: jsonb('content').default([]), // Stores Konva shapes
  thumbnail: text('thumbnail'), // Base64 or URL
  isPublic: boolean('is_public').default(false),
  lastEdited: timestamp('last_edited').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
});

// BOARD PERMISSIONS TABLE (for sharing)
export const boardPermissions = pgTable('board_permissions', {
  id: serial('id').primaryKey(),
  boardId: integer('board_id').references(() => boards.id).notNull(),
  email: text('email').notNull(), // Email of the person given access
  userId: integer('user_id').references(() => users.id), // Null if user hasn't signed up yet
  permission: text('permission').notNull().default('view'), // 'view' or 'edit'
  createdAt: timestamp('created_at').defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Board = typeof boards.$inferSelect;
export type NewBoard = typeof boards.$inferInsert;
export type BoardPermission = typeof boardPermissions.$inferSelect;
export type NewBoardPermission = typeof boardPermissions.$inferInsert;

