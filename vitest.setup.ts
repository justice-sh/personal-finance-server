import 'reflect-metadata'; // Essential for NestJS's decorator-based dependency injection to work in tests
import { AppConfig } from '@/config/config.service';
import { LocalDatabase } from './test/database/instance/local.db';

/**
 * Global teardown function to clean up any leftover test databases and close the PostgreSQL client connection after all tests have run.
 */
export async function teardown() {
  if (AppConfig.TEST_DB_SOURCE !== 'local') {
    console.warn('Global teardown skipped: TEST_DB_SOURCE is not "local".');
    return;
  }

  console.log('Global teardown started. Cleaning up test databases and closing client connection...');

  const db = new LocalDatabase();
  await db.purgeTestDatabase();
  await db.getClient().end();

  console.log('Global teardown complete. All test databases cleaned up and client connection closed.');
}
