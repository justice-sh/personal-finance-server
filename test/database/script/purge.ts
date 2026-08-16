import { LocalDatabase } from '../instance/local.db';
import { LiteDatabase } from '../instance/lite.db';

async function run() {
  try {
    const db = new LocalDatabase();
    await db.purgeTestDatabase();
    await db.getClient().end();

    await LiteDatabase.cleanupAllTestDatabases();

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

void run();
