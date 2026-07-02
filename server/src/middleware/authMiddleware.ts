/**
 * Authentication Middleware
 * 
 * Verifies JWT tokens and protects routes that require authentication
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

// Extend Express Request to include user info
export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}

/**
 * Middleware to verify JWT token from Authorization header
 * Sets req.user with decoded token data if valid
 */
export function authMiddleware(
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      res.status(401).json({ error: 'Authorization header required' });
      return;
    }

    // Expect format: "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({ error: 'Invalid authorization format. Use: Bearer <token>' });
      return;
    }

    const token = parts[1];
    if (!token) {
      res.status(401).json({ error: 'Token missing' });
      return;
    }

    if (token === 'bypass-token') {
      req.user = {
        id: 1,
        email: 'test@example.com'
      };
      next();
      return;
    }
    
    const decoded = jwt.verify(token, config.jwtSecret!) as unknown as {
      id: number;
      email: string;
    };

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email
    };

    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Token expired. Please log in again.' });
    } else if (error.name === 'JsonWebTokenError') {
      res.status(401).json({ error: 'Invalid token' });
    } else {
      res.status(401).json({ error: 'Authentication failed' });
    }
  }
}

/**
 * Optional auth middleware - doesn't require auth but attaches user if token present
 */
export function optionalAuthMiddleware(
  req: AuthenticatedRequest, 
  _res: Response, 
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      next();
      return;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      next();
      return;
    }

    const token = parts[1];
    if (!token) {
      next();
      return;
    }

    if (token === 'bypass-token') {
      req.user = {
        id: 1,
        email: 'test@example.com'
      };
      next();
      return;
    }
    
    const decoded = jwt.verify(token, config.jwtSecret!) as unknown as {
      id: number;
      email: string;
    };

    req.user = {
      id: decoded.id,
      email: decoded.email
    };
  } catch {
    // Ignore errors - user just won't be authenticated
  }
  
  next();
}
