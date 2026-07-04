import { LocalDatabase } from '../instance/local.db';

async function run() {
  try {
    const db = new LocalDatabase();
    await db.purgeTestDatabase();
    await db.getClient().end();
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

void run();
