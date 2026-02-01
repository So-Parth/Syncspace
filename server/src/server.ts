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
import { config, validateConfig } from './config/env';
import { handleConnection } from './handlers/socketHandler';
import { db } from './db';
import { users, boards, boardPermissions } from './db/schema';
import { authMiddleware, optionalAuthMiddleware, AuthenticatedRequest } from './middleware/authMiddleware';

// --- INITIALIZATION ---
function startServer(): void {
  try { validateConfig(); } catch (error) { process.exit(1); }
  
  const app = express();
  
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
  app.put('/api/boards/:id', async (req, res) => {
    const { elements, thumbnail, title } = req.body;
    const updateData: any = { lastEdited: new Date() };
    if (elements !== undefined) updateData.content = elements;
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail;
    if (title !== undefined) updateData.title = title;
    
    await db.update(boards)
      .set(updateData)
      .where(eq(boards.id, Number(req.params.id)));
    res.json({ success: true });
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
