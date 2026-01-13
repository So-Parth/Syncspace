/**
 * Environment Configuration
 * 
 * Centralized environment variable management with validation
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  /** Server port (default: 3000) */
  port: parseInt(process.env.PORT || '3000', 10),
  
  /** Node environment (development, production, test) */
  nodeEnv: process.env.NODE_ENV || 'development',
  
  /** CORS origin - allowed origins for Socket.io connections */
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  
  /** Server host (default: localhost) */
  host: process.env.HOST || 'localhost',
  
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
    if (config.nodeEnv === 'production') {
      throw new Error('JWT_SECRET must be set and at least 32 characters in production');
    } else {
      // Use a development fallback but warn
      config.jwtSecret = 'dev-secret-do-not-use-in-production-32chars';
      console.warn('[Security] WARNING: Using development JWT secret. Set JWT_SECRET in .env for production!');
    }
  }
}

