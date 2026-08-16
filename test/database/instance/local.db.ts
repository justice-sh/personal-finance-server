import postgres from 'postgres';
import { TestDatabase } from '../database.type';
import { AppConfig } from '@/config/config.service';
import { NodeEnv } from '@/shared/enums/node-env.enum';

const sql = postgres({
  user: AppConfig.DB_USERNAME,
  host: AppConfig.DB_HOST,
  database: 'postgres', // Connect to the default 'postgres' database for administrative tasks
  password: AppConfig.DB_PASSWORD,
  port: AppConfig.DB_PORT,
});

export class LocalDatabase extends TestDatabase {
  private static readonly dbPrefix = 'test_db_result';

  /**
   * Test database mode:
   * - dynamic: create random db per test run (default)
   * - static: reuse a predictable static test db
   * - local: use pre-existing DB_NAME from environment (must set vitest config to maxWorkers=1)
   */
  private static readonly mode: 'local' | 'dynamic' | 'static' = AppConfig.TEST_DB_MODE;

  private readonly dbName: string;

  constructor() {
    super();
    this.dbName = this.getDbName();
  }

  getClient(): postgres.Sql<Record<string, never>> {
    return sql;
  }

  protected async doSetup(): Promise<{ connectionString: string }> {
    await this.assertDbVersion();

    await this.createDynamicDatabase(this.dbName);

    if (LocalDatabase.mode === 'local' && AppConfig.VITEST_MAX_WORKERS > 1) {
      console.warn(
        `TEST_DB_MODE is "local" while VITEST_MAX_WORKERS=${AppConfig.VITEST_MAX_WORKERS}. ` +
          'Consider setting max workers to 1 to avoid race conditions.',
      );
    }

    return { connectionString: this.createConnectionString(this.dbName) };
  }

  async teardown() {
    // await this.dropDatabase(this.dbName); // Performed by global teardown to improve test speed.
  }

  /**
   * Utility to purge (drop) all test databases starting with `this.dbPrefix`.
   * - Use this to clear clutter from failed test runs or aborted processes.
   */
  async purgeTestDatabase() {
    if (AppConfig.NODE_ENV !== NodeEnv.TEST) {
      console.warn('Cleanup aborted: NODE_ENV is not "test".');
      return;
    }

    if (LocalDatabase.mode === 'local') {
      // In local mode, we assume the user is managing their own test database and we don't want to drop it.
      return;
    }

    try {
      await this.assertDbVersion();

      const escapedPrefix = LocalDatabase.dbPrefix.replace(/[_%]/g, '\\$&');

      const pattern = `${escapedPrefix}%`;

      const res: { datname: string }[] =
        await sql`SELECT datname FROM pg_database WHERE datname LIKE ${pattern} ESCAPE '\\'`;

      const databases = res.map((row) => row.datname);

      if (databases.length === 0) {
        console.log('No orphaned test databases found.');
        return;
      }

      console.log(`Found ${databases.length} test databases. Starting purge...`);

      for (const dbName of databases) {
        await sql`DROP DATABASE IF EXISTS ${sql(dbName)} WITH (FORCE)`;
        console.log(`- Dropped: ${dbName}`);
      }

      console.log('Test database cleanup complete.');
    } catch (err) {
      console.error('Error during global database cleanup:', err);
      throw err;
    }
  }

  private async assertDbVersion(): Promise<void> {
    try {
      const res: { server_version_num: string }[] = await sql`SHOW server_version_num`;
      const versionNum = parseInt(res[0].server_version_num, 10);

      if (versionNum < 130000) {
        throw new Error(
          `LocalDatabase requires PostgreSQL 13+ (needed for "DROP DATABASE ... WITH (FORCE)" syntax). ` +
            `Detected server_version_num=${versionNum}. Please upgrade your PostgreSQL installation.`,
        );
      }
    } catch (err) {
      console.error('Error checking PostgreSQL version:', err);
      throw err;
    }
  }

  private async createDatabase(newDbName: string) {
    try {
      // Check if DB exists to avoid errors
      const res = await sql`SELECT 1 FROM pg_database WHERE datname = ${newDbName}`;

      if (res.length === 0) {
        await sql`CREATE DATABASE ${sql(newDbName)}`;
        console.log(`Database ${newDbName} created successfully.`);
      } else {
        console.log(`Database ${newDbName} already exists.`);
      }
    } catch (err) {
      console.error('Error creating database:', err);
      throw err;
    }
  }

  protected assertTestEnvironment(): void {
    super.assertTestEnvironment();

    if (!this.dbName.toLowerCase().includes('test')) {
      throw new Error(`LocalDatabase safety check: DB_NAME="${this.dbName}" does not appear to be a test database.`);
    }
  }

  private async createDynamicDatabase(newDbName: string) {
    return this.createDatabase(newDbName);
  }

  private async dropDatabase(dbName: string) {
    try {
      await sql`DROP DATABASE IF EXISTS ${sql(dbName)} WITH (FORCE)`;
      console.log(`Database ${dbName} deleted successfully.`);
    } catch (err) {
      console.error(`Error deleting database ${dbName}:`, err);
    }
  }

  private getDbName() {
    switch (LocalDatabase.mode) {
      case 'dynamic': {
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        return `${LocalDatabase.dbPrefix}_${randomSuffix}`;
      }
      case 'static':
        return `${LocalDatabase.dbPrefix}_static`;
      case 'local': {
        if (process.env.DB_NAME) return process.env.DB_NAME;
        throw new Error('DB_NAME environment variable must be set when using "local" mode for LocalDatabase.');
      }
    }
  }

  private createConnectionString(dbName: string): string {
    return `postgresql://${AppConfig.DB_USERNAME}:${AppConfig.DB_PASSWORD}@${AppConfig.DB_HOST}:${AppConfig.DB_PORT}/${dbName}`;
  }
}
