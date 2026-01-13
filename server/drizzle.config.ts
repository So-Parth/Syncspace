import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env from current working directory (server folder)
const envPath = resolve(process.cwd(), '.env');
console.log('Looking for .env at:', envPath);
dotenv.config({ path: envPath });

console.log('DATABASE_URL loaded:', process.env.DATABASE_URL ? 'Yes (hidden)' : 'NO - Check your .env file!');

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || '',
  },
});
