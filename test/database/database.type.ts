import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { Database } from '@infra/database/types';
import { getDatabase } from '@infra/database/utils/get-db.util';
import { AppConfig } from '@/config/config.service';
import { NodeEnv } from '@/common/enums/node-env.enum';

export abstract class TestDatabase {
  ds: Database;
  connectionString: string;

  constructor() {
    this.ds = {} as Database;
    this.connectionString = '';
  }

  async setup(): Promise<TestDatabase> {
    this.assertTestEnvironment();

    const { connectionString } = await this.doSetup();

    const { database } = getDatabase(connectionString);
    this.ds = database;
    this.connectionString = connectionString;

    await migrate(this.ds as unknown as PostgresJsDatabase<Record<string, never>>, { migrationsFolder: './drizzle' });

    return this;
  }

  protected abstract doSetup(): Promise<{ connectionString: string }>;

  private toRows<T>(result: unknown): T[] {
    if (Array.isArray(result)) return result as T[];

    if (result && typeof result === 'object' && 'rows' in result) {
      const rows = (result as { rows?: unknown }).rows;
      if (Array.isArray(rows)) return rows as T[];
    }

    return [];
  }

  async clearDatabase() {
    if (!this.ds) return;

    this.assertTestEnvironment();

    // 1. Get all table names from the public schema
    const query = sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      AND table_name != '__drizzle_migrations'; 
  `;

    const result = await this.ds.execute<{ table_name: string }>(query);
    const tables = this.toRows<{ table_name: string }>(result);

    // 2. Map results to a string array
    const tableNames = tables.map((row) => `"${row.table_name}"`).join(', ');

    // 3. If tables exist, truncate them
    if (tableNames.length > 0) {
      await this.ds.execute(sql.raw(`TRUNCATE TABLE ${tableNames} RESTART IDENTITY CASCADE;`));
    }
  }

  abstract teardown(): Promise<void>;

  protected assertTestEnvironment(): void {
    if (AppConfig.NODE_ENV !== NodeEnv.TEST) {
      throw new Error(`LocalDatabase may only be used in a test environment. Current NODE_ENV="${AppConfig.NODE_ENV}".`);
    }
  }
}
