import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

// Global variables to hold the database instances
let poolInstance: Pool | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

export function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL must be set. Did you forget to provision a database?",
    );
  }
  
  if (!poolInstance) {
    poolInstance = new Pool({ connectionString: process.env.DATABASE_URL });
    dbInstance = drizzle(poolInstance, { schema });
  }
  
  return { pool: poolInstance, db: dbInstance };
}

// Export getters that require initialization first
export const getPool = () => {
  if (!poolInstance) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return poolInstance;
};

export const getDb = () => {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return dbInstance;
};

// For backward compatibility - these will throw if not initialized
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(target, prop) {
    const actualDb = getDb();
    return (actualDb as any)[prop];
  }
});

export const pool = new Proxy({} as Pool, {
  get(target, prop) {
    const actualPool = getPool();
    return (actualPool as any)[prop];
  }
});
