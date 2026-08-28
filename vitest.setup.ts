import 'reflect-metadata'; // Essential for NestJS's decorator-based dependency injection to work in tests
import { AppConfig } from '@/config/config.service';
import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { LocalDatabase } from 'test/database/instance/local.db';
import { LiteDatabase } from 'test/database/instance/lite.db';
import { LoggerService } from '@nestjs/common/services/logger.service';

/**
 * Custom wrapper for NestJS TestingModule
 * Applies a default logger so you don't have to repeat it in every spec file.
 */
export const createTestModule = (
  metadata: Parameters<typeof Test.createTestingModule>[0],
): TestingModuleBuilder => {
  const defaultLogger: LoggerService = console;

  return Test.createTestingModule(metadata).setLogger(defaultLogger);
};

/**
 * Global teardown function to clean up any leftover test databases and close the PostgreSQL client connection after all tests have run.
 */
export async function teardown() {
  if (AppConfig.TEST_DB_SOURCE === 'local') {
    console.log(
      'Global teardown started. Cleaning up local test databases and closing client connection...',
    );
    const db = new LocalDatabase();
    await db.purgeTestDatabase();
    await db.getClient().end();
    console.log(
      'Global teardown complete. All test databases cleaned up and client connection closed.',
    );
  } else if (AppConfig.TEST_DB_SOURCE === 'lite') {
    console.log(
      'Global teardown started. Cleaning up file-based lite test databases...',
    );
    await LiteDatabase.cleanupAllTestDatabases();
    console.log('Global teardown complete. File-based lite databases cleaned up.');
  } else {
    console.warn(
      `Global teardown skipped: TEST_DB_SOURCE is "${AppConfig.TEST_DB_SOURCE}".`,
    );
  }
}
