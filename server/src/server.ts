/**
 * Hub Server - Entry Point
 */

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { eq, desc, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config, validateConfig } from './config/env';
import { handleConnection } from './handlers/socketHandler';
import { db } from './db';
import { users, boards, boardPermissions, workspaces, workspaceMembers, goals, kanbanColumns, tasks, taskComments, workspaceInvites, activities } from './db/schema';
import { authMiddleware, optionalAuthMiddleware, AuthenticatedRequest } from './middleware/authMiddleware';

// --- INITIALIZATION ---
function startServer(): void {
  try { validateConfig(); } catch (error) { process.exit(1); }
  
  const app = express();

  // Helper for logging activities
  const logActivity = async (workspaceId: number, userId: number, action: string, entityType: string, entityId: number, metadata?: any) => {
    try {
      await db.insert(activities).values({
        workspaceId,
        userId,
        action,
        entityType,
        entityId,
        metadata
      });
    } catch (err) {
      console.error('[ActivityLog] Failed to log activity:', err);
    }
  };
  
  // --- MIDDLEWARE ---
  
  // Dynamic CORS to verify localhost/127.0.0.1 support
  app.use(cors({
     origin: (origin, callback) => {
         // Allow requests with no origin (like mobile apps or curl requests)
         if (!origin) return callback(null, true);
         
         // In dev, allow any localhost
         if (config.nodeEnv === 'development' && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
             return callback(null, true);
         }
         
         if (origin === config.corsOrigin) {
             return callback(null, true);
         }
         
         callback(new Error('Not allowed by CORS'));
     },
     credentials: true
  }));
  app.use(express.json({ limit: '10mb' })); // Limit payload size
  
  // --- RATE LIMITING (Only in production) ---
  if (config.nodeEnv === 'production') {
    // General rate limit: 100 requests per 15 minutes per IP
    const generalLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: { error: 'Too many requests. Please try again later.' },
      standardHeaders: true,
      legacyHeaders: false,
    });

    // Strict rate limit for auth routes: 10 attempts per 15 minutes
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 10,
      message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
      standardHeaders: true,
      legacyHeaders: false,
      skipSuccessfulRequests: true,
    });

    // API rate limit: 60 requests per minute
    const apiLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 60,
      message: { error: 'API rate limit exceeded. Please slow down.' },
      standardHeaders: true,
      legacyHeaders: false,
    });

    app.use(generalLimiter);
    app.use('/api', apiLimiter);
    app.use('/api/auth', authLimiter);
    console.log('[Security] Rate limiting enabled (production mode)');
  } else {
    console.log('[Dev] Rate limiting disabled for development');
  }

  // --- API ROUTES ---

  // AUTH: REGISTER
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, name } = req.body;
      
      // Input validation
      if (!email || !password || !name) {
        res.status(400).json({ error: 'Email, password, and name are required' });
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address' });
        return;
      }

      // Password validation (minimum 8 chars, at least 1 uppercase, 1 lowercase, 1 number)
      if (password.length < 8) {
        res.status(400).json({ error: 'Password must be at least 8 characters long' });
        return;
      }
      if (!/[A-Z]/.test(password)) {
        res.status(400).json({ error: 'Password must contain at least one uppercase letter' });
        return;
      }
      if (!/[a-z]/.test(password)) {
        res.status(400).json({ error: 'Password must contain at least one lowercase letter' });
        return;
      }
      if (!/[0-9]/.test(password)) {
        res.status(400).json({ error: 'Password must contain at least one number' });
        return;
      }

      // Name validation
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        res.status(400).json({ error: 'Name must be at least 2 characters long' });
        return;
      }

      // Normalize email to lowercase
      const normalizedEmail = email.toLowerCase().trim();
      
      const hashed = await bcrypt.hash(password, 12); // Increased salt rounds from 10 to 12
      const [newUser] = await db.insert(users).values({ 
        email: normalizedEmail, 
        passwordHash: hashed, 
        name: trimmedName 
      }).returning({ id: users.id, email: users.email, name: users.name });
      
      if (!newUser) {
        throw new Error('User creation returned empty result');
      }
      
      const token = jwt.sign(
        { id: newUser.id, email: newUser.email }, 
        config.jwtSecret, 
        { expiresIn: '7d' }
      );
      console.log('[Auth] Registration successful');
      res.json({ token, user: newUser });
    } catch (e: any) {
      console.error('[Auth] Registration error:', e);
      console.error('[Auth] Error code:', e.code);
      console.error('[Auth] Error message:', e.message);
      console.error('[Auth] Error stack:', e.stack);
      
      if (e.code === '23505') { // Postgres unique constraint violation
        res.status(400).json({ error: 'An account with this email already exists' });
      } else {
        // In development, return actual error for debugging
        const errorMessage = config.nodeEnv === 'development' 
          ? `Registration failed: ${e.message}` 
          : 'Registration failed. Please try again.';
        res.status(400).json({ error: errorMessage });
      }
    }
  });

  // AUTH: LOGIN
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Input validation
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Normalize email
      const normalizedEmail = email.toLowerCase().trim();
      
      const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail));
      
      if (!user) {
        // Don't reveal whether email exists
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }
      
      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatch) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      const token = jwt.sign(
        { id: user.id, email: user.email }, 
        config.jwtSecret, 
        { expiresIn: config.jwtExpiresIn } as any
      );
      console.log('[Auth] Login successful');
      res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (e: any) {
      console.error('[Auth] Login error:', e.message);
      res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  });

  // BOARDS: LIST (My Boards) - Optional auth to filter user's boards
  app.get('/api/boards', optionalAuthMiddleware, async (req: AuthenticatedRequest, res) => {
    if (req.user) {
      // If authenticated, get boards owned by user OR shared with user
      const userBoards = await db.select().from(boards)
        .where(eq(boards.ownerId, req.user.id))
        .orderBy(desc(boards.lastEdited));
      res.json(userBoards);
    } else {
      // If not authenticated, only return public boards
      const publicBoards = await db.select().from(boards)
        .where(eq(boards.isPublic, true))
        .orderBy(desc(boards.lastEdited));
      res.json(publicBoards);
    }
  });

  // BOARDS: CREATE - Requires auth
  app.post('/api/boards', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { title } = req.body;
      const [newBoard] = await db.insert(boards).values({
        title: title || 'Untitled Board',
        ownerId: req.user!.id, // Get from authenticated user
        content: [],
      }).returning();
      res.json(newBoard);
    } catch (e) {
      res.status(500).json({ error: 'Failed to create board' });
    }
  });

  // BOARDS: GET ONE - Check access
  app.get('/api/boards/:id', optionalAuthMiddleware, async (req: AuthenticatedRequest, res) => {
    const boardId = Number(req.params.id);
    const [board] = await db.select().from(boards).where(eq(boards.id, boardId));
    
    if (!board) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }

    // Check access: public boards are viewable by anyone
    if (board.isPublic) {
      res.json(board);
      return;
    }

    // For private boards, user must be owner or have permission
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    if (board.ownerId === req.user.id) {
      res.json(board);
      return;
    }

    // Check permissions
    const [perm] = await db.select().from(boardPermissions)
      .where(and(eq(boardPermissions.boardId, boardId), eq(boardPermissions.email, req.user.email)));
    
    if (perm) {
      res.json(board);
    } else {
      res.status(403).json({ error: 'Access denied' });
    }
  });

  // BOARDS: UPDATE (Save)
  app.put('/api/boards/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { elements, thumbnail, title, content } = req.body;
      const boardId = Number(req.params.id);
      
      console.log('[Board] Saving board:', boardId);
      console.log('[Board] Elements received:', elements ? `${JSON.stringify(elements).length} chars` : 'none');
      console.log('[Board] Content received:', content ? `${JSON.stringify(content).length} chars` : 'none');
      
      const updateData: any = { lastEdited: new Date() };
      
      // Accept both 'elements' and 'content' for flexibility
      if (elements !== undefined) updateData.content = elements;
      if (content !== undefined) updateData.content = content;
      if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
      if (title !== undefined) updateData.title = title;
      
      console.log('[Board] Update data content:', updateData.content ? `${JSON.stringify(updateData.content).length} chars` : 'none');
      
      await db.update(boards)
        .set(updateData)
        .where(eq(boards.id, boardId));
      
      console.log('[Board] Save successful');
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Board] Save error:', err.message);
      res.status(500).json({ error: 'Failed to save board' });
    }
  });

  // --- SHARING/PERMISSION ROUTES ---

  // SHARE: Add permission
  app.post('/api/boards/:id/share', async (req, res) => {
    try {
      const { email, permission } = req.body; // permission: 'view' or 'edit'
      const boardId = Number(req.params.id);
      
      // Check if permission already exists
      const [existing] = await db.select().from(boardPermissions)
        .where(and(eq(boardPermissions.boardId, boardId), eq(boardPermissions.email, email)));
      
      if (existing) {
        // Update existing permission
        await db.update(boardPermissions)
          .set({ permission })
          .where(eq(boardPermissions.id, existing.id));
      } else {
        // Create new permission
        await db.insert(boardPermissions).values({ boardId, email, permission });
      }
      
      res.json({ success: true });
    } catch (e: any) {
      console.error('[Share] Error:', e.message);
      res.status(500).json({ error: 'Failed to share board' });
    }
  });

  // SHARE: Get permissions for a board
  app.get('/api/boards/:id/permissions', async (req, res) => {
    const boardId = Number(req.params.id);
    const permissions = await db.select().from(boardPermissions).where(eq(boardPermissions.boardId, boardId));
    res.json(permissions);
  });

  // SHARE: Remove permission
  app.delete('/api/boards/:id/share/:email', async (req, res) => {
    const boardId = Number(req.params.id);
    const email = decodeURIComponent(req.params.email);
    await db.delete(boardPermissions)
      .where(and(eq(boardPermissions.boardId, boardId), eq(boardPermissions.email, email)));
    res.json({ success: true });
  });

  // CHECK ACCESS: Verify if a user has access to a board
  app.get('/api/boards/:id/access', async (req, res) => {
    const boardId = Number(req.params.id);
    const userEmail = req.query.email as string;
    
    if (!userEmail) {
      res.status(400).json({ error: 'Email query param required' });
      return;
    }

    // Get board
    const [board] = await db.select().from(boards).where(eq(boards.id, boardId));
    if (!board) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }

    // Check if public
    if (board.isPublic) {
      res.json({ access: true, permission: 'view' });
      return;
    }

    // Check if owner
    const [user] = await db.select().from(users).where(eq(users.email, userEmail));
    if (user && board.ownerId === user.id) {
      res.json({ access: true, permission: 'owner' });
      return;
    }

    // Check permissions
    const [perm] = await db.select().from(boardPermissions)
      .where(and(eq(boardPermissions.boardId, boardId), eq(boardPermissions.email, userEmail)));
    
    if (perm) {
      res.json({ access: true, permission: perm.permission });
    } else {
      res.json({ access: false, permission: null });
    }
  });

  // ============================================
  // WORKSPACES API
  // ============================================

  // GET workspace activities
  app.get('/api/workspaces/:workspaceId/activities', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const limit = Number(req.query.limit) || 50;
      
      const feed = await db.select({
        id: activities.id,
        action: activities.action,
        entityType: activities.entityType,
        entityId: activities.entityId,
        metadata: activities.metadata,
        createdAt: activities.createdAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email
        }
      })
      .from(activities)
      .leftJoin(users, eq(activities.userId, users.id))
      .where(eq(activities.workspaceId, workspaceId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
      
      res.json(feed);
    } catch (err: any) {
      console.error('[Activities] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch activities' });
    }
  });

  // GET all workspaces for user
  app.get('/api/workspaces', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      
      // Get workspaces where user is owner or member
      const ownedWorkspaces = await db.select().from(workspaces)
        .where(eq(workspaces.ownerId, userId));
      
      const memberWorkspaceIds = await db.select({ workspaceId: workspaceMembers.workspaceId })
        .from(workspaceMembers)
        .where(eq(workspaceMembers.userId, userId));
      
      const memberWorkspacesPromises = memberWorkspaceIds.map(async (m) => {
        const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, m.workspaceId));
        return ws;
      });
      const memberWorkspaces = (await Promise.all(memberWorkspacesPromises)).filter(Boolean);
      
      res.json([...ownedWorkspaces, ...memberWorkspaces]);
    } catch (err: any) {
      console.error('[Workspaces] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch workspaces' });
    }
  });

  // CREATE workspace
  app.post('/api/workspaces', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { name, type, description } = req.body;
      const [workspace] = await db.insert(workspaces).values({
        name: name || 'My Workspace',
        type: type || 'personal',
        description,
        ownerId: req.user!.id
      }).returning();
      
      res.json(workspace);
    } catch (err: any) {
      console.error('[Workspaces] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create workspace' });
    }
  });

  // ============================================
  // GOALS API
  // ============================================

  // GET all active (non-archived) goals in workspace
  app.get('/api/workspaces/:workspaceId/goals', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const includeArchived = req.query.archived === 'true';
      
      const conditions = includeArchived
        ? eq(goals.workspaceId, workspaceId)
        : and(eq(goals.workspaceId, workspaceId), eq(goals.isArchived, false));
      
      const allGoals = await db.select().from(goals)
        .where(conditions!)
        .orderBy(desc(goals.createdAt));
      res.json(allGoals);
    } catch (err: any) {
      console.error('[Goals] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch goals' });
    }
  });

  // GET archived goals in workspace
  app.get('/api/workspaces/:workspaceId/goals/archived', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const archivedGoals = await db.select().from(goals)
        .where(and(eq(goals.workspaceId, workspaceId), eq(goals.isArchived, true)))
        .orderBy(desc(goals.updatedAt));
      res.json(archivedGoals);
    } catch (err: any) {
      console.error('[Goals] Archived error:', err.message);
      res.status(500).json({ error: 'Failed to fetch archived goals' });
    }
  });

  // CREATE goal
  app.post('/api/workspaces/:workspaceId/goals', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const { title, description, status, priority, dueDate } = req.body;
      
      const [goal] = await db.insert(goals).values({
        workspaceId,
        title: title || 'New Goal',
        description,
        status: status || 'not_started',
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        ownerId: req.user!.id
      }).returning();
      
      if (!goal) {
        res.status(500).json({ error: 'Failed to create goal' });
        return;
      }
      
      await logActivity(workspaceId, req.user!.id, 'created', 'goal', goal.id, { title: goal.title });
      
      // Create default Kanban columns for the goal
      const defaultColumns = ['To Do', 'In Progress', 'Done'];
      const defaultColors = ['#94a3b8', '#fbbf24', '#22c55e'];
      for (let i = 0; i < defaultColumns.length; i++) {
        await db.insert(kanbanColumns).values({
          goalId: goal.id,
          title: defaultColumns[i] as string,
          position: i,
          color: defaultColors[i]
        });
      }
      
      res.json(goal);
    } catch (err: any) {
      console.error('[Goals] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create goal' });
    }
  });

  // UPDATE goal
  app.put('/api/goals/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.id);
      const { title, description, status, priority, dueDate, progress } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) updateData.status = status;
      if (priority !== undefined) updateData.priority = priority;
      if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
      if (progress !== undefined) updateData.progress = progress;
      
      const [updated] = await db.update(goals).set(updateData).where(eq(goals.id, goalId)).returning();
      if (updated) {
        await logActivity(updated.workspaceId, req.user!.id, 'updated', 'goal', updated.id, updateData);
      }
      res.json(updated);
    } catch (err: any) {
      console.error('[Goals] Update error:', err.message);
      res.status(500).json({ error: 'Failed to update goal' });
    }
  });

  // ARCHIVE/UNARCHIVE goal
  app.put('/api/goals/:id/archive', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.id);
      const { archived } = req.body; // true = archive, false = unarchive
      
      const [updated] = await db.update(goals)
        .set({ isArchived: archived, updatedAt: new Date() })
        .where(eq(goals.id, goalId))
        .returning();
      
      if (!updated) {
        res.status(404).json({ error: 'Goal not found' });
        return;
      }
      
      await logActivity(updated.workspaceId, req.user!.id, archived ? 'archived' : 'unarchived', 'goal', updated.id, { title: updated.title });
      res.json(updated);
    } catch (err: any) {
      console.error('[Goals] Archive error:', err.message);
      res.status(500).json({ error: 'Failed to archive goal' });
    }
  });

  // DELETE goal
  app.delete('/api/goals/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.id);
      // Get goal first to grab workspaceId
      const [goal] = await db.select().from(goals).where(eq(goals.id, goalId));
      if (!goal) {
        res.status(404).json({ error: 'Goal not found' });
        return;
      }
      // Delete related tasks first
      await db.delete(tasks).where(eq(tasks.goalId, goalId));
      // Delete columns
      await db.delete(kanbanColumns).where(eq(kanbanColumns.goalId, goalId));
      // Delete goal
      await db.delete(goals).where(eq(goals.id, goalId));
      
      await logActivity(goal.workspaceId, req.user!.id, 'deleted', 'goal', goal.id, { title: goal.title });
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Goals] Delete error:', err.message);
      res.status(500).json({ error: 'Failed to delete goal' });
    }
  });

  // ============================================
  // KANBAN COLUMNS API
  // ============================================

  // GET columns for a goal
  app.get('/api/goals/:goalId/columns', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.goalId);
      const columns = await db.select().from(kanbanColumns)
        .where(eq(kanbanColumns.goalId, goalId))
        .orderBy(kanbanColumns.position);
      res.json(columns);
    } catch (err: any) {
      console.error('[Columns] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch columns' });
    }
  });

  // CREATE column
  app.post('/api/goals/:goalId/columns', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.goalId);
      const { title, color, position } = req.body;
      
      const [column] = await db.insert(kanbanColumns).values({
        goalId,
        title: title || 'New Column',
        color: color || '#94a3b8',
        position: position ?? 0
      }).returning();
      
      res.json(column);
    } catch (err: any) {
      console.error('[Columns] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create column' });
    }
  });

  // UPDATE column
  app.put('/api/columns/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const columnId = Number(req.params.id);
      const { title, color, position } = req.body;
      
      const updateData: any = {};
      if (title !== undefined) updateData.title = title;
      if (color !== undefined) updateData.color = color;
      if (position !== undefined) updateData.position = position;
      
      const [updated] = await db.update(kanbanColumns).set(updateData).where(eq(kanbanColumns.id, columnId)).returning();
      res.json(updated);
    } catch (err: any) {
      console.error('[Columns] Update error:', err.message);
      res.status(500).json({ error: 'Failed to update column' });
    }
  });

  // DELETE column
  app.delete('/api/columns/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const columnId = Number(req.params.id);
      await db.delete(tasks).where(eq(tasks.columnId, columnId));
      await db.delete(kanbanColumns).where(eq(kanbanColumns.id, columnId));
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Columns] Delete error:', err.message);
      res.status(500).json({ error: 'Failed to delete column' });
    }
  });

  // ============================================
  // TASKS API
  // ============================================

  // GET tasks for a goal (all columns)
  app.get('/api/goals/:goalId/tasks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const goalId = Number(req.params.goalId);
      const allTasks = await db.select().from(tasks)
        .where(eq(tasks.goalId, goalId))
        .orderBy(tasks.position);
      res.json(allTasks);
    } catch (err: any) {
      console.error('[Tasks] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  });

  // CREATE task
  app.post('/api/columns/:columnId/tasks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const columnId = Number(req.params.columnId);
      const { title, description, priority, dueDate, labels, goalId } = req.body;
      
      // Get max position
      const existingTasks = await db.select().from(tasks).where(eq(tasks.columnId, columnId));
      const maxPos = existingTasks.length > 0 ? Math.max(...existingTasks.map(t => t.position)) : -1;
      
      const [task] = await db.insert(tasks).values({
        columnId,
        goalId: goalId || 0,
        title: title || 'New Task',
        description,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        labels: labels || [],
        position: maxPos + 1,
        assigneeId: req.user!.id
      }).returning();
      
      res.json(task);
    } catch (err: any) {
      console.error('[Tasks] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create task' });
    }
  });

  // UPDATE task
  app.put('/api/tasks/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const { title, description, status, priority, dueDate, labels, assigneeId } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) updateData.status = status;
      if (priority !== undefined) updateData.priority = priority;
      if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
      if (labels !== undefined) updateData.labels = labels;
      if (assigneeId !== undefined) updateData.assigneeId = assigneeId;
      
      const [updated] = await db.update(tasks).set(updateData).where(eq(tasks.id, taskId)).returning();
      res.json(updated);
    } catch (err: any) {
      console.error('[Tasks] Update error:', err.message);
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  // MOVE task (change column and/or position)
  app.put('/api/tasks/:id/move', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const { columnId, position } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      if (columnId !== undefined) updateData.columnId = columnId;
      if (position !== undefined) updateData.position = position;
      
      const [updated] = await db.update(tasks).set(updateData).where(eq(tasks.id, taskId)).returning();
      res.json(updated);
    } catch (err: any) {
      console.error('[Tasks] Move error:', err.message);
      res.status(500).json({ error: 'Failed to move task' });
    }
  });

  // DELETE task
  app.delete('/api/tasks/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      await db.delete(tasks).where(eq(tasks.id, taskId));
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Tasks] Delete error:', err.message);
      res.status(500).json({ error: 'Failed to delete task' });
    }
  });

  // ============================================
  // RBAC HELPER
  // ============================================

  // Role hierarchy: owner > admin > editor > viewer
  const ROLE_HIERARCHY: Record<string, number> = {
    owner: 40,
    admin: 30,
    editor: 20,
    viewer: 10,
  };

  async function getUserWorkspaceRole(userId: number, workspaceId: number): Promise<string | null> {
    // Check if owner
    const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, workspaceId));
    if (!ws) return null;
    if (ws.ownerId === userId) return 'owner';

    // Check membership
    const [member] = await db.select().from(workspaceMembers)
      .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)));
    return member ? member.role : null;
  }

  function hasPermission(userRole: string | null, requiredRole: string): boolean {
    if (!userRole) return false;
    return (ROLE_HIERARCHY[userRole] || 0) >= (ROLE_HIERARCHY[requiredRole] || 0);
  }

  // ============================================
  // WORKSPACE MEMBERS API
  // ============================================

  // GET members of a workspace
  app.get('/api/workspaces/:id/members', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const wsId = Number(req.params.id);
      const userRole = await getUserWorkspaceRole(req.user!.id, wsId);
      if (!userRole) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      // Get workspace owner
      const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, wsId));
      if (!ws) { res.status(404).json({ error: 'Workspace not found' }); return; }
      const [ownerUser] = await db.select({ id: users.id, name: users.name, email: users.email, avatarUrl: users.avatarUrl })
        .from(users).where(eq(users.id, ws.ownerId));
      if (!ownerUser) { res.status(500).json({ error: 'Owner not found' }); return; }

      // Get all members
      const members = await db.select({
        id: workspaceMembers.id,
        userId: workspaceMembers.userId,
        role: workspaceMembers.role,
        joinedAt: workspaceMembers.joinedAt,
        userName: users.name,
        userEmail: users.email,
        userAvatar: users.avatarUrl,
      }).from(workspaceMembers)
        .innerJoin(users, eq(workspaceMembers.userId, users.id))
        .where(eq(workspaceMembers.workspaceId, wsId));

      // Combine owner + members
      const allMembers = [
        { id: 0, userId: ownerUser.id, role: 'owner', joinedAt: ws.createdAt, userName: ownerUser.name, userEmail: ownerUser.email, userAvatar: ownerUser.avatarUrl },
        ...members,
      ];
      res.json(allMembers);
    } catch (err: any) {
      console.error('[Members] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch members' });
    }
  });

  // UPDATE member role (admin+ only)
  app.put('/api/workspaces/:id/members/:userId', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const wsId = Number(req.params.id);
      const targetUserId = Number(req.params.userId);
      const { role } = req.body;

      const userRole = await getUserWorkspaceRole(req.user!.id, wsId);
      if (!hasPermission(userRole, 'admin')) {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }

      // Prevent changing owner role
      const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, wsId));
      if (!ws) { res.status(404).json({ error: 'Workspace not found' }); return; }
      if (ws.ownerId === targetUserId) {
        res.status(400).json({ error: 'Cannot change owner role' });
        return;
      }

      const [updated] = await db.update(workspaceMembers)
        .set({ role })
        .where(and(eq(workspaceMembers.workspaceId, wsId), eq(workspaceMembers.userId, targetUserId)))
        .returning();
      res.json(updated);
    } catch (err: any) {
      console.error('[Members] Update role error:', err.message);
      res.status(500).json({ error: 'Failed to update role' });
    }
  });

  // REMOVE member (admin+ only)
  app.delete('/api/workspaces/:id/members/:userId', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const wsId = Number(req.params.id);
      const targetUserId = Number(req.params.userId);

      const userRole = await getUserWorkspaceRole(req.user!.id, wsId);

      // Members can remove themselves; admins can remove others
      if (req.user!.id !== targetUserId && !hasPermission(userRole, 'admin')) {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }

      // Prevent removing owner
      const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, wsId));
      if (!ws) { res.status(404).json({ error: 'Workspace not found' }); return; }
      if (ws.ownerId === targetUserId) {
        res.status(400).json({ error: 'Cannot remove workspace owner' });
        return;
      }

      await db.delete(workspaceMembers)
        .where(and(eq(workspaceMembers.workspaceId, wsId), eq(workspaceMembers.userId, targetUserId)));
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Members] Remove error:', err.message);
      res.status(500).json({ error: 'Failed to remove member' });
    }
  });

  // ============================================
  // WORKSPACE INVITES API
  // ============================================

  // GENERATE invite link (admin+ only)
  app.post('/api/workspaces/:id/invites', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const wsId = Number(req.params.id);
      const { role, maxUses, expiresInHours } = req.body;

      const userRole = await getUserWorkspaceRole(req.user!.id, wsId);
      if (!hasPermission(userRole, 'admin')) {
        res.status(403).json({ error: 'Admin access required to create invites' });
        return;
      }

      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = expiresInHours ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000) : null;

      const [invite] = await db.insert(workspaceInvites).values({
        workspaceId: wsId,
        token,
        role: role || 'editor',
        invitedBy: req.user!.id,
        maxUses: maxUses || null,
        expiresAt,
      }).returning();

      res.json({ ...invite, inviteUrl: `${req.protocol}://${req.get('host')}/api/workspaces/join?token=${token}` });
    } catch (err: any) {
      console.error('[Invites] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create invite' });
    }
  });

  // JOIN workspace via invite token
  app.post('/api/workspaces/join', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { token } = req.body;
      if (!token) {
        res.status(400).json({ error: 'Invite token required' });
        return;
      }

      const [invite] = await db.select().from(workspaceInvites)
        .where(eq(workspaceInvites.token, token));

      if (!invite) {
        res.status(404).json({ error: 'Invalid invite link' });
        return;
      }

      // Check expiration
      if (invite.expiresAt && new Date() > invite.expiresAt) {
        res.status(410).json({ error: 'Invite link has expired' });
        return;
      }

      // Check max uses
      if (invite.maxUses && invite.useCount >= invite.maxUses) {
        res.status(410).json({ error: 'Invite link has reached maximum uses' });
        return;
      }

      // Check if already a member
      const existingRole = await getUserWorkspaceRole(req.user!.id, invite.workspaceId);
      if (existingRole) {
        res.status(400).json({ error: 'You are already a member of this workspace' });
        return;
      }

      // Add as member
      await db.insert(workspaceMembers).values({
        workspaceId: invite.workspaceId,
        userId: req.user!.id,
        role: invite.role,
        invitedBy: invite.invitedBy,
      });

      // Increment use count
      await db.update(workspaceInvites)
        .set({ useCount: invite.useCount + 1 })
        .where(eq(workspaceInvites.id, invite.id));

      const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, invite.workspaceId));
      res.json({ success: true, workspace: ws, role: invite.role });
    } catch (err: any) {
      console.error('[Invites] Join error:', err.message);
      res.status(500).json({ error: 'Failed to join workspace' });
    }
  });

  // ============================================
  // TASK COMMENTS API
  // ============================================

  // GET comments for a task
  app.get('/api/tasks/:id/comments', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const comments = await db.select({
        id: taskComments.id,
        taskId: taskComments.taskId,
        userId: taskComments.userId,
        content: taskComments.content,
        createdAt: taskComments.createdAt,
        updatedAt: taskComments.updatedAt,
        userName: users.name,
        userAvatar: users.avatarUrl,
      }).from(taskComments)
        .innerJoin(users, eq(taskComments.userId, users.id))
        .where(eq(taskComments.taskId, taskId))
        .orderBy(taskComments.createdAt);

      res.json(comments);
    } catch (err: any) {
      console.error('[Comments] Error:', err.message);
      res.status(500).json({ error: 'Failed to fetch comments' });
    }
  });

  // POST comment on a task (viewer+ can comment)
  app.post('/api/tasks/:id/comments', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const { content } = req.body;

      if (!content || !content.trim()) {
        res.status(400).json({ error: 'Comment content is required' });
        return;
      }

      const [comment] = await db.insert(taskComments).values({
        taskId,
        userId: req.user!.id,
        content: content.trim(),
      }).returning();

      // Fetch with user info
      const [user] = await db.select({ name: users.name, avatarUrl: users.avatarUrl })
        .from(users).where(eq(users.id, req.user!.id));

      res.json({ ...comment, userName: user?.name, userAvatar: user?.avatarUrl });
    } catch (err: any) {
      console.error('[Comments] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create comment' });
    }
  });

  // --- SERVER START ---
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: config.corsOrigin, methods: ['GET', 'POST'], credentials: true }
  });
  
  io.on('connection', (socket) => handleConnection(socket));

  httpServer.listen(config.port, config.host, () => {
    console.log(`[Hub] Server running on http://${config.host}:${config.port}`);
    console.log(`[Hub] Postgres + Drizzle Active`);
  });
}

startServer();
