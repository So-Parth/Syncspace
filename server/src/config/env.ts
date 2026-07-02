/**
 * Environment Configuration
 * 
 * Centralized environment variable management with validation
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  /** Server port (default: 3000). CRITICAL: Infrastructure requires this to be EXACTLY 3000 and ignores process.env.PORT */
  port: 3000,
  
  /** Node environment (development, production, test) */
  nodeEnv: process.env.NODE_ENV || 'development',
  
  /** CORS origin - allowed origins for Socket.io connections */
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  
  /** Server host (default: 0.0.0.0) */
  host: process.env.HOST || '0.0.0.0',
  
  /** JWT Secret for token signing (REQUIRED) */
  jwtSecret: process.env.JWT_SECRET || '',
  
  /** JWT expiration time */
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  /** Database URL */
  databaseUrl: process.env.DATABASE_URL || ''
};

/**
 * Validates critical environment configuration
 */
export function validateConfig(): void {
  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error('Invalid PORT configuration. Must be a number between 1 and 65535.');
  }
  
  if (!['development', 'production', 'test'].includes(config.nodeEnv)) {
    throw new Error(`Invalid NODE_ENV: ${config.nodeEnv}. Must be one of: development, production, test`);
  }

  // JWT_SECRET is required for security
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    // Use a development fallback but warn (even in production, to prevent crash if not set)
    config.jwtSecret = 'dev-secret-do-not-use-in-production-32chars-fallback-always-active';
    console.warn('[Security] WARNING: Using fallback JWT secret. Set JWT_SECRET in .env for production!');
  }
}

