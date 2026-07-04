import { sql } from 'drizzle-orm';
import { Database } from '@infra/database/types';
import { AppConfig } from '@/config/config.service';
import { NodeEnv } from '@/common/enums/node-env.enum';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { getDatabase } from '@infra/database/utils/get-db.util';

export abstract class TestDatabase {
  ds: Database;
  connectionString: string;

  constructor() {
    this.ds = {} as Database;
    this.connectionString = '';
  }

  async setup() {
    this.assertTestEnvironment();

    const { connectionString } = await this.doSetup();

    const { database } = getDatabase(connectionString);
    this.ds = database;
    this.connectionString = connectionString;

    await migrate(this.ds as any, { migrationsFolder: './drizzle' });

    return this;
  }

  protected abstract doSetup(): Promise<{ connectionString: string }>;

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

    const tables = await this.ds.execute<{ table_name: string }>(query);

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
