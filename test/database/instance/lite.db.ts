/* eslint-disable @typescript-eslint/triple-slash-reference */
/// <reference path="../../types/lite-db-contrib.d.ts" />

import * as path from 'path';
import * as fs from 'fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { citext } from '@electric-sql/pglite/contrib/citext';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';
import { drizzle } from 'drizzle-orm/pglite';
import type { Database } from '@infra/database/types';
import { relations, schema } from '@infra/database/schema';
import { TestDatabase } from '../database.type';
import { AppConfig } from '@/config/config.service';
import { NodeEnv } from '@/shared/enums/node-env.enum';

type LiteStorageMode = 'memory' | 'file';

export class LiteDatabase extends TestDatabase {
  private static readonly dataFilePrefix = 'test_db_result_';

  private dataDir?: string;
  private readonly storageMode: LiteStorageMode;
  private client?: PGlite;

  constructor() {
    super();
    this.storageMode = AppConfig.TEST_DB_LITE_SOURCE_STORAGE_MODE;
    this.dataDir = this.buildDataDir();
  }

  override async setup(): Promise<TestDatabase> {
    this.assertTestEnvironment();

    if (this.storageMode === 'file' && this.dataDir) {
      await fs.mkdir(path.dirname(this.dataDir), { recursive: true });
    }

    this.client = new PGlite({
      dataDir: this.storageMode === 'memory' ? undefined : this.dataDir,
      extensions: { citext, uuid_ossp },
    });

    // Wait for the database to be fully initialized before proceeding
    await this.client.waitReady;

    const dbInstance = drizzle({ client: this.client, relations }) as unknown as Database;
    dbInstance.schema = schema;

    this.ds = dbInstance;
    this.connectionString = this.storageMode === 'memory' ? 'memory://' : `file://${this.dataDir}`;

    await this.applyMigrations();

    return this;
  }

  protected doSetup(): Promise<{ connectionString: string }> {
    throw new Error('not implemented');
  }

  async teardown(): Promise<void> {
    this.assertTestEnvironment();

    if (this.client) {
      await this.client.close();
    }
  }

  private async applyMigrations(): Promise<void> {
    if (!this.client) {
      throw new Error('Lite migration setup failed: database client is not initialized.');
    }

    // Execute migrations manually via client.exec to support multiple SQL statements.
    const migrationsFolder = path.join(process.cwd(), 'drizzle');

    const entries = await fs.readdir(migrationsFolder, { withFileTypes: true });
    const migrationDirectories = entries
      .filter((entry) => entry.isDirectory() && /^\d+_/.test(entry.name))
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right));

    if (migrationDirectories.length === 0) {
      throw new Error('Lite migration setup failed: no migration directories found in drizzle/.');
    }

    for (const migrationDirectory of migrationDirectories) {
      const sqlPath = path.join(migrationsFolder, migrationDirectory, 'migration.sql');
      const sqlContent = await fs.readFile(sqlPath, 'utf8');
      await this.client.exec(sqlContent);
    }
  }

  /**
   * Static utility to purge test data files/directories created by the lite test DB source.
   * Deletes only entries that match the known safe prefix.
   */
  static async cleanupAllTestDatabases(): Promise<string[]> {
    if (AppConfig.NODE_ENV !== NodeEnv.TEST) {
      console.warn('Lite cleanup aborted: NODE_ENV is not "test".');
      return [];
    }

    const baseDir = this.getBaseDataDir();
    if (!(await this.pathExists(baseDir))) {
      console.log(`Lite cleanup skipped: base directory not found (${baseDir}).`);
      return [];
    }

    const root = path.parse(baseDir).root;
    if (baseDir === root) {
      throw new Error('Lite cleanup aborted: refusing to operate on filesystem root.');
    }

    const entries = await fs.readdir(baseDir, { withFileTypes: true });
    const candidates = entries.filter((entry) => entry.name.startsWith(this.dataFilePrefix));

    if (candidates.length === 0) {
      console.log('Lite cleanup skipped: no orphaned lite test data files found.');
      return [];
    }

    const deletedPaths: string[] = [];

    for (const entry of candidates) {
      const targetPath = path.join(baseDir, entry.name);

      if (entry.isDirectory()) {
        await fs.rm(targetPath, { recursive: true, force: true });
      } else {
        await fs.unlink(targetPath);
      }

      deletedPaths.push(targetPath);
    }

    console.log(`Lite database cleanup complete. Deleted ${deletedPaths.length} item(s):`);
    for (const deletedPath of deletedPaths) {
      console.log(`- ${deletedPath}`);
    }

    return deletedPaths;
  }

  private buildDataDir(): string | undefined {
    if (this.storageMode === 'memory') {
      return undefined;
    }

    const uniqueSuffix = `${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const baseDir = LiteDatabase.getBaseDataDir();
    const resolvedBaseDir = path.resolve(baseDir);

    return path.join(resolvedBaseDir, `${LiteDatabase.dataFilePrefix}${uniqueSuffix}`);
  }

  private static getBaseDataDir(): string {
    return AppConfig.TEST_DB_LITE_SOURCE_DATA_DIR?.trim() || path.join(process.cwd(), '.tmp', 'lite-db');
  }

  private static async pathExists(targetPath: string): Promise<boolean> {
    try {
      await fs.access(targetPath);
      return true;
    } catch {
      return false;
    }
  }
}
