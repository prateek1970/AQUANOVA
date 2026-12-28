import mongoose from 'mongoose';
import { env } from './env.js';

let dbConnected = false;

/**
 * Connects to MongoDB only if MONGODB_URI is configured.
 * Failures are non-fatal so the application can run locally without a database.
 */
export async function connectOptionalDatabase() {
  if (!env.mongodbUri) {
    console.log('[DB] MONGODB_URI not set. Running in local stateless mode (MongoDB disabled).');
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 3000,
    });
    dbConnected = true;
    console.log('[DB] Connected to MongoDB.');
    return true;
  } catch (error) {
    dbConnected = false;
    console.warn(`[DB] MongoDB unavailable (${error.message}). Continuing without database.`);
    return false;
  }
}

export function getDatabaseStatus() {
  return dbConnected ? 'connected' : 'disabled';
}
