/**
 * Hub Server - Entry Point
 */

import express from 'express';
import { createServer } from 'http';
import { createServer as createViteServer } from 'vite';
import { Server } from 'socket.io';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { eq, desc, and, ne, asc } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config, validateConfig } from './config/env';
import { handleConnection } from './handlers/socketHandler';
import { db, pool } from './db';
import { users, boards, boardPermissions, workspaces, workspaceMembers, projects, tasks, taskComments, workspaceInvites, activities } from './db/schema';
import { authMiddleware, optionalAuthMiddleware, AuthenticatedRequest } from './middleware/authMiddleware';
import { generateBoard, generateDiagram, suggestWorkflow } from './services/geminiService';
import { seedWorkspaceData } from './services/seedService';

// --- INITIALIZATION ---
async function startServer() {
  try { validateConfig(); } catch (error) { process.exit(1); }
  
  if (pool) {
    pool.query(`CREATE INDEX IF NOT EXISTS idx_tasks_project_priority_status ON tasks (project_id, priority, status);`)
      .then(() => console.log('[DB] Created index idx_tasks_project_priority_status on tasks'))
      .catch((err: any) => console.error('[DB] Failed to create index:', err));
  }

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
  app.use(cors({ origin: '*', credentials: false }));
  app.use(express.json({ limit: '10mb' })); // Limit payload size

  // --- SECURITY HEADERS ---
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // Conditional X-Frame-Options to allow AI Studio previews but enforce DENY in external standalone production
    const isAiStudio = req.headers.referer?.includes('ai.studio') || req.headers.host?.includes('run.app');
    if (process.env.NODE_ENV === 'production' && !isAiStudio) {
      res.setHeader('X-Frame-Options', 'DENY');
    }
    next();
  });
  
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
      
      // Auto-create a default workspace for the registering user
      const [workspace] = await db.insert(workspaces).values({
        name: 'My Workspace',
        type: 'personal',
        ownerId: newUser.id
      }).returning();
      
      if (workspace) {
        await seedWorkspaceData(newUser.id, workspace.id);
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

  // AUTH: FIREBASE LOGIN SYNC
  app.post('/api/auth/firebase', async (req, res) => {
    try {
      const { firebaseToken } = req.body;
      if (!firebaseToken) {
        res.status(400).json({ error: 'firebaseToken is required' });
        return;
      }

      // Decode the firebase JWT to get the user email and name (ignoring signature for prototype simplicity)
      const decodedPayload: any = jwt.decode(firebaseToken);
      if (!decodedPayload || !decodedPayload.email) {
        res.status(401).json({ error: 'Invalid firebase token' });
        return;
      }

      const email = decodedPayload.email.toLowerCase().trim();
      const name = decodedPayload.name || email.split('@')[0];

      // Check if user exists
      let [user] = await db.select().from(users).where(eq(users.email, email));
      
      if (!user) {
        // Register the firebase user in postgres
        const passwordHash = await bcrypt.hash('firebase-provided-auth', 10);
        const [newUser] = await db.insert(users).values({
          email,
          name,
          passwordHash
        }).returning();
        user = newUser;

        // Give them a default workspace
        const [workspace] = await db.insert(workspaces).values({
          name: 'My Workspace',
          type: 'personal',
          ownerId: user.id
        }).returning();
        if (workspace) {
          await seedWorkspaceData(user.id, workspace.id);
        }
      } else {
        // Auto-create workspace on login if they don't have one
        const userWorkspaces = await db.select().from(workspaces).where(eq(workspaces.ownerId, user.id));
        if (userWorkspaces.length === 0) {
          const [workspace] = await db.insert(workspaces).values({
            name: 'My Workspace',
            type: 'personal',
            ownerId: user.id
          }).returning();
          if (workspace) {
            await seedWorkspaceData(user.id, workspace.id);
          }
        }
      }

      // Generate local Postgres JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email }, 
        config.jwtSecret, 
        { expiresIn: config.jwtExpiresIn } as any
      );
      
      console.log('[Auth] Firebase Auth Sync successful');
      res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (e: any) {
      console.error('[Auth] Firebase Sync error:', e);
      res.status(500).json({ error: 'Sync failed' });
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

      // Check and auto-create workspace on login if they don't have one
      const userWorkspaces = await db.select().from(workspaces).where(eq(workspaces.ownerId, user.id));
      if (userWorkspaces.length === 0) {
        const [workspace] = await db.insert(workspaces).values({
          name: 'My Workspace',
          type: 'personal',
          ownerId: user.id
        }).returning();
        if (workspace) {
          await seedWorkspaceData(user.id, workspace.id);
        }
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

  // USER: UPDATE PROFILE
  app.put('/api/user/profile', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const { name, email, currentPassword, newPassword, avatarUrl } = req.body;
      
      // Load current user
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      
      const updateData: any = {};
      if (name !== undefined) {
        const trimmedName = name.trim();
        if (trimmedName.length < 2) {
          res.status(400).json({ error: 'Name must be at least 2 characters long' });
          return;
        }
        updateData.name = trimmedName;
      }
      
      if (email !== undefined) {
        const normalizedEmail = email.toLowerCase().trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
          res.status(400).json({ error: 'Please enter a valid email address' });
          return;
        }
        updateData.email = normalizedEmail;
      }

      if (avatarUrl !== undefined) {
        updateData.avatarUrl = avatarUrl;
      }
      
      if (newPassword !== undefined) {
        if (!currentPassword) {
          res.status(400).json({ error: 'Current password is required to change password' });
          return;
        }
        const passwordMatch = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!passwordMatch) {
          res.status(401).json({ error: 'Incorrect current password' });
          return;
        }
        if (newPassword.length < 8) {
          res.status(400).json({ error: 'New password must be at least 8 characters long' });
          return;
        }
        if (!/[A-Z]/.test(newPassword)) {
          res.status(400).json({ error: 'New password must contain at least one uppercase letter' });
          return;
        }
        if (!/[a-z]/.test(newPassword)) {
          res.status(400).json({ error: 'New password must contain at least one lowercase letter' });
          return;
        }
        if (!/[0-9]/.test(newPassword)) {
          res.status(400).json({ error: 'New password must contain at least one number' });
          return;
        }
        updateData.passwordHash = await bcrypt.hash(newPassword, 12);
      }
      
      const [updatedUser] = await db.update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning({ id: users.id, email: users.email, name: users.name, avatarUrl: users.avatarUrl });
        
      res.json(updatedUser);
    } catch (e: any) {
      console.error('[User] Profile update error:', e.message);
      if (e.code === '23505') {
        res.status(400).json({ error: 'An account with this email already exists' });
      } else {
        res.status(500).json({ error: 'Failed to update profile' });
      }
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

  // BOARDS: GET ONE - Check access (with auto-create fallback)
  app.get('/api/boards/:id', optionalAuthMiddleware, async (req: AuthenticatedRequest, res) => {
    const boardId = req.params.id as string;
    let [board] = await db.select().from(boards).where(eq(boards.id, boardId));
    
    if (!board) {
      console.log('[Board] Board not found, attempting auto-creation for boardId:', boardId);
      let boardTitle = 'Untitled Whiteboard';
      let ownerId = req.user ? req.user.id : 1;
      
      try {
        const [project] = await db.select().from(projects).where(eq(projects.id, String(boardId)));
        if (project) {
          boardTitle = `${project.title} Board`;
          ownerId = project.ownerId || ownerId;
        }
      } catch (err) {
        console.warn('[Board] Failed to query associated project context:', err);
      }
      
      try {
        const [newBoard] = await db.insert(boards).values({
          id: boardId,
          title: boardTitle,
          ownerId: ownerId,
          content: [],
          isPublic: true
        }).returning();
        board = newBoard;
        console.log('[Board] Auto-created board successfully:', boardId);
      } catch (err) {
        console.error('[Board] Failed to auto-create board:', err);
        res.status(404).json({ error: 'Board not found and could not be initialized' });
        return;
      }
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
      const boardId = req.params.id as string;
      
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
      const boardId = req.params.id as string;
      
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
    const boardId = req.params.id as string;
    const permissions = await db.select().from(boardPermissions).where(eq(boardPermissions.boardId, boardId));
    res.json(permissions);
  });

  // SHARE: Remove permission
  app.delete('/api/boards/:id/share/:email', async (req, res) => {
    const boardId = req.params.id as string;
    const email = decodeURIComponent(req.params.email);
    await db.delete(boardPermissions)
      .where(and(eq(boardPermissions.boardId, boardId), eq(boardPermissions.email, email)));
    res.json({ success: true });
  });

  // CHECK ACCESS: Verify if a user has access to a board
  app.get('/api/boards/:id/access', async (req, res) => {
    const boardId = req.params.id as string;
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
      
      const memberWorkspacesPromises = memberWorkspaceIds.map(async (m: any) => {
        const [ws] = await db.select().from(workspaces).where(eq(workspaces.id, m.workspaceId));
        return ws;
      });
      const memberWorkspaces = (await Promise.all(memberWorkspacesPromises)).filter(Boolean);
      
      let allWorkspaces = [...ownedWorkspaces, ...memberWorkspaces];
      
      if (allWorkspaces.length === 0) {
        const [defaultWs] = await db.insert(workspaces).values({
          name: 'My Workspace',
          type: 'personal',
          ownerId: userId
        }).returning();
        if (defaultWs) {
          allWorkspaces = [defaultWs];
        }
      }
      
      res.json(allWorkspaces);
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
  // PROJECTS AND TASKS API
  // ============================================

  // GET urgent tasks across all projects in a workspace (Optional, adapting existing logic)
  app.get('/api/workspaces/:wsId/urgent-tasks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const wsId = Number(req.params.wsId);
      const userId = req.user!.id;
      
      const userRole = await getUserWorkspaceRole(userId, wsId);
      if (!userRole) {
        res.status(403).json({ error: 'Access denied' });
        return;
      }

      const urgentTasks = await db.select({
        id: tasks.id,
        projectId: tasks.projectId,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        dueDate: tasks.dueDate,
        position: tasks.position,
        assigneeId: tasks.assigneeId,
        workspaceId: projects.workspaceId,
        projectTitle: projects.title
      })
      .from(tasks)
      .innerJoin(projects, eq(tasks.projectId, projects.id))
      .where(
        and(
          eq(projects.workspaceId, wsId),
          eq(tasks.priority, 'urgent'),
          ne(tasks.status, 'completed'),
          eq(projects.isArchived, false)
        )
      )
      .orderBy(asc(tasks.dueDate));

      res.json({ tasks: urgentTasks });
    } catch (error: any) {
      console.error('[API] Failed to fetch workspace urgent tasks:', error.message);
      res.status(500).json({ error: 'Failed to fetch urgent tasks' });
    }
  });

  // GET all active projects
  app.get('/api/workspaces/:workspaceId/projects', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const includeArchived = req.query.archived === 'true';
      
      const conditions = includeArchived
        ? eq(projects.workspaceId, workspaceId)
        : and(eq(projects.workspaceId, workspaceId), eq(projects.isArchived, false));
      
      const allProjects = await db.select().from(projects).where(conditions!).orderBy(desc(projects.createdAt));
      res.json(allProjects);
    } catch (err: any) {
      console.error('[Projects] List error:', err.message);
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  });

  // GET all archived projects
  app.get('/api/workspaces/:workspaceId/projects/archived', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const workspaceId = Number(req.params.workspaceId);
      const conditions = and(eq(projects.workspaceId, workspaceId), eq(projects.isArchived, true));
      
      const allProjects = await db.select().from(projects).where(conditions!).orderBy(desc(projects.createdAt));
      res.json(allProjects);
    } catch (err: any) {
      console.error('[Projects] List archived error:', err.message);
      res.status(500).json({ error: 'Failed to fetch archived projects' });
    }
  });

  // CREATE project
  app.post('/api/projects', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { title, description, workspace_id, status, priority, dueDate, progress, health, icon } = req.body;
      
      if (!title || !workspace_id) {
        res.status(400).json({ error: 'title and workspace_id are required' });
        return;
      }
      
      // Verify workspace exists
      const wsTarget = await db.select().from(workspaces).where(eq(workspaces.id, Number(workspace_id)));
      if (wsTarget.length === 0) {
        res.status(400).json({ error: 'workspace_id must reference a valid workspace' });
        return;
      }
      
      const [project] = await db.insert(projects).values({
        workspaceId: Number(workspace_id),
        title: title.trim(),
        description: description?.trim(),
        status: status || 'not_started',
        priority: priority || 'medium',
        health: health || 'stable',
        progress: progress !== undefined ? Number(progress) : 0,
        dueDate: dueDate ? new Date(dueDate) : null,
        icon: icon || 'rocket_launch',
        ownerId: req.user!.id
      }).returning();
      
      await logActivity(Number(workspace_id), req.user!.id, 'created', 'project', project.id, { title: project.title });
      res.json(project);
    } catch (err: any) {
      console.error('[Projects] Create error:', err.message);
      res.status(500).json({ error: 'Failed to create project' });
    }
  });

  // GET single project
  app.get('/api/projects/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const projectId = req.params.id as string;
      const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
      if (!project) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      res.json(project);
    } catch (err: any) {
      console.error('[Projects] Fetch error:', err.message);
      res.status(500).json({ error: 'Failed to fetch project' });
    }
  });

  // UPDATE project
  app.put('/api/projects/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const projectId = req.params.id as string;
      const updateData: any = { updatedAt: new Date(), ...req.body };
      
      // Strip out workspace info to prevent switching
      delete updateData.workspace_id;
      delete updateData.workspaceId;
      
      if (updateData.dueDate) updateData.dueDate = new Date(updateData.dueDate);
      
      const [updated] = await db.update(projects).set(updateData).where(eq(projects.id, projectId)).returning();
      if (!updated) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      await logActivity(updated.workspaceId, req.user!.id, 'updated', 'project', updated.id, updateData);
      res.json(updated);
    } catch (err: any) {
      console.error('[Projects] Update error:', err.message);
      res.status(500).json({ error: 'Failed to update project' });
    }
  });

  // DELETE project
  app.delete('/api/projects/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const projectId = req.params.id as string;
      const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
      if (!project) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      // Delete project (cascade handles tasks)
      await db.delete(projects).where(eq(projects.id, projectId));
      await logActivity(project.workspaceId, req.user!.id, 'deleted', 'project', project.id, { title: project.title });
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Projects] Delete error:', err.message);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  });

  // ============================================
  // TASKS API
  // ============================================

  // GET tasks for project
  app.get('/api/projects/:projectId/tasks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const projectId = req.params.projectId as string;
      const allTasks = await db.select().from(tasks).where(eq(tasks.projectId, projectId)).orderBy(tasks.position);
      res.json(allTasks);
    } catch (err: any) {
      console.error('[Tasks] List error:', err.message);
      res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  });

  // CREATE task
  app.post('/api/tasks', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { title, description, project_id, status, priority, dueDate } = req.body;
      
      if (!title || !project_id) {
        res.status(400).json({ error: 'title and project_id are required' });
        return;
      }
      
      const prj = await db.select().from(projects).where(eq(projects.id, project_id));
      if (prj.length === 0) {
        res.status(400).json({ error: 'project_id must reference a valid project' });
        return;
      }
      
      const existingTasks = await db.select().from(tasks).where(eq(tasks.projectId, String(project_id)));
      const maxPos = existingTasks.length > 0 ? Math.max(...existingTasks.map((t: any) => t.position)) : -1;

      const [task] = await db.insert(tasks).values({
        projectId: project_id,
        title: title.trim(),
        description: description?.trim(),
        status: status || 'todo',
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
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
      const taskId = req.params.id as string;
      const updateData: any = { updatedAt: new Date(), ...req.body };
      delete updateData.project_id;
      delete updateData.projectId;
      
      if (updateData.dueDate) updateData.dueDate = new Date(updateData.dueDate);
      
      const [updated] = await db.update(tasks).set(updateData).where(eq(tasks.id, taskId)).returning();
      if (!updated) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      console.error('[Tasks] Update error:', err.message);
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  // DELETE task
  app.delete('/api/tasks/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = req.params.id as string;
      const [taskReq] = await db.select().from(tasks).where(eq(tasks.id, taskId));
      if (!taskReq) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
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
      const taskId = req.params.id as string;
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
      const taskId = req.params.id as string;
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

  // --- AI ENDPOINTS ---

  // AI Endpoint: Generate the entire Project with tasks
  app.post('/api/ai/generate-board', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { prompt, workspaceId } = req.body;
      if (!prompt || !prompt.trim()) {
        res.status(400).json({ error: 'Description prompt is required' });
        return;
      }

      let wsId = Number(workspaceId);
      if (!wsId) {
        const [personalWs] = await db.select().from(workspaces).where(eq(workspaces.ownerId, req.user!.id));
        if (personalWs) {
          wsId = personalWs.id;
        } else {
          res.status(400).json({ error: 'workspaceId is required' });
          return;
        }
      }

      console.log('[AI Board] Generating board structures for workspaceId:', wsId, 'prompt:', prompt);
      const generated = await generateBoard(prompt.trim());

      const { title, description, icon, priority, tasks: generatedTasks } = generated;

      const [project] = await db.insert(projects).values({
        workspaceId: wsId,
        title: title || 'New AI Project',
        description: description || 'Generated with SyncSpace AI Assistant',
        icon: icon || 'rocket_launch',
        priority: priority || 'medium',
        status: 'not_started',
        progress: 0,
        ownerId: req.user!.id
      }).returning();

      if (!project) {
        res.status(500).json({ error: 'Failed to create project database record' });
        return;
      }

      await logActivity(wsId, req.user!.id, 'created', 'project', Number(project.workspaceId), { title: project.title, aiGenerated: true });

      // Create generated tasks
      for (let j = 0; j < generatedTasks.length; j++) {
        const t = generatedTasks[j];
        
        const status = t.status || 'todo';

        await db.insert(tasks).values({
          projectId: project.id,
          title: t.title,
          description: t.description || '',
          priority: t.priority || 'medium',
          status: status,
          position: j
        });
      }

      res.json({ success: true, projectId: project.id, title: project.title });
    } catch (err: any) {
      console.error('[AI Board] Error generating board:', err);
      res.status(500).json({ error: err.message || 'Failed to generate project' });
    }
  });

  // AI Endpoint: Generate shape elements directly on whiteboard canvas
  app.post('/api/ai/generate-diagram', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { prompt, boardId } = req.body;
      if (!prompt || !prompt.trim()) {
        res.status(400).json({ error: 'Diagram prompt is required' });
        return;
      }

      const targetBoardId = String(boardId);
      if (!targetBoardId) {
        res.status(400).json({ error: 'boardId is required' });
        return;
      }

      console.log('[AI Diagram] Generating flowchart nodes for boardId:', targetBoardId, 'prompt:', prompt);
      const result = await generateDiagram(prompt.trim());
      const generatedElements = result.elements || [];

      // Read board to update record persistence
      // Board ID is varchar in the schema
      try {
        const [board] = await db.select().from(boards).where(eq(boards.id, targetBoardId));
        if (!board) {
          let boardTitle = 'Untitled Whiteboard';
          try {
            const [project] = await db.select().from(projects).where(eq(projects.id, targetBoardId));
            if (project) boardTitle = `${project.title} Board`;
          } catch (e) { /* ignore error */ }

          await db.insert(boards).values({
            id: targetBoardId,
            title: boardTitle,
            ownerId: req.user!.id,
            content: generatedElements,
            isPublic: true
          });
        } else {
          const existingContent = (board.content as any[]) || [];
          const updatedContent = [...existingContent, ...generatedElements];

          await db.update(boards)
            .set({ content: updatedContent, lastEdited: new Date() })
            .where(eq(boards.id, targetBoardId));
        }
      } catch (err) {
        console.error('[AI Diagram] Db auto-create failed', err);
      }

      res.json({ elements: generatedElements });
    } catch (err: any) {
      console.error('[AI Diagram] Error generating shapes:', err);
      res.status(500).json({ error: err.message || 'Failed to generate diagram visual nodes' });
    }
  });

  // AI Endpoint: Get interactive suggestions based on current board context
  app.post('/api/ai/suggest', authMiddleware, async (req: AuthenticatedRequest, res) => {
    try {
      const { prompt, boardId } = req.body;
      if (!prompt || !prompt.trim()) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const targetProjectId = String(boardId);
      if (!targetProjectId) {
        res.status(400).json({ error: 'boardId is required' });
        return;
      }

      // Query database for board context (title, tasks)
      const [project] = await db.select().from(projects).where(eq(projects.id, targetProjectId));
      const projectTitle = project?.title || 'Active SyncSpace Project';

      const activeTasks = await db.select().from(tasks).where(eq(tasks.projectId, targetProjectId));

      console.log('[AI Suggest] Analyzing context for suggestions...', projectTitle);
      const textResponse = await suggestWorkflow(prompt.trim(), {
        boardTitle: projectTitle,
        tasks: activeTasks
      });

      res.json({ response: textResponse });
    } catch (err: any) {
      console.error('[AI Suggest] Error generating suggestions:', err);
      res.status(500).json({ error: err.message || 'Failed to compose suggestions' });
    }
  });

  // --- STATIC FILES / VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Safely resolve client path using process.cwd()
    const dirPath = path.join(process.cwd(), 'dist');
    app.use(express.static(dirPath));
    
    // SPA Fallback for client routes
    app.get('*', (req, res, next) => {
      // Only send the HTML file for non-API routes 
      // to allow front-end routing
      if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(dirPath, 'index.html'));
      } else {
        next();
      }
    });
  }

  // --- SERVER START ---
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'], credentials: false }
  });
  
  io.on('connection', (socket) => handleConnection(socket));

  httpServer.listen(config.port, config.host, () => {
    console.log(`[Hub] Server running on http://${config.host}:${config.port}`);
    console.log(`[Hub] Postgres + Drizzle Active`);
  });
}

startServer();
