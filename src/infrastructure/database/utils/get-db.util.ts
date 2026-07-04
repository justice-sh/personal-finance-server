import { relations, schema } from '../schema';
import { Database } from '../types';
import { drizzle } from 'drizzle-orm/postgres-js';

export function getDatabase(connectionString: string): { database: Database } {
  const database = drizzle(connectionString, { relations }) as unknown as Database;

  database.schema = schema;

  return { database };
}
