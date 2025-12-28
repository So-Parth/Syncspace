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
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  /** Server host (default: localhost) */
  host: process.env.HOST || 'localhost'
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
}
