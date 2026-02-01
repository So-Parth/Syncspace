/**
 * Database Connection Module
 * 
 * Handles PostgreSQL connection with proper URL parsing and error handling
 */

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, PoolConfig } from 'pg';
import * as schema from './schema';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

/**
 * Parse and validate DATABASE_URL from environment
 */
function getDatabaseUrl(): string {
  let url = process.env.DATABASE_URL || '';
  
  // Remove surrounding quotes if present (common .env issue)
  url = url.trim().replace(/^["']|["']$/g, '');
  
  if (!url) {
    console.error('[DB] ERROR: DATABASE_URL is not set in your .env file');
    console.error('[DB] Please add: DATABASE_URL="your-postgres-connection-string"');
    process.exit(1);
  }
  
  // Validate URL format
  if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
    console.error('[DB] ERROR: DATABASE_URL must start with postgres:// or postgresql://');
    process.exit(1);
  }
  
  return url;
}

/**
 * Create and export the database connection
 */
const databaseUrl = getDatabaseUrl();

// Parse SSL requirement from URL or default to true for cloud providers
const useSSL = databaseUrl.includes('neon.tech') || 
               databaseUrl.includes('supabase') || 
               databaseUrl.includes('railway') ||
               databaseUrl.includes('sslmode=require');

const poolConfig: PoolConfig = {
  connectionString: databaseUrl,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
  max: 10, // Maximum connections in pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
};

const pool = new Pool(poolConfig);

// Handle pool errors
pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

// Test connection immediately
pool.connect()
  .then((client) => {
    console.log('[DB] ✓ Connected to PostgreSQL successfully');
    client.release();
  })
  .catch((err) => {
    console.error('[DB] ✗ Failed to connect to PostgreSQL');
    console.error('[DB] Error:', err.message);
    console.error('[DB] Please check your DATABASE_URL in .env file');
    // Don't exit - let the app start but queries will fail
  });

export const db = drizzle(pool, { schema });
export { pool };
