import { TestDatabase } from './database.type';
import { LocalDatabase } from './instance/local.db';
import { AppConfig } from '@/config/config.service';
import { DockerDatabase } from './instance/docker.db';
import { LiteDatabase } from './instance/lite.db';

function assertNever(value: never): never {
  throw new Error(`Unsupported TEST_DB_SOURCE: ${String(value)}`);
}

export function getTestDatabase(): TestDatabase {
  switch (AppConfig.TEST_DB_SOURCE) {
    case 'docker':
      return new DockerDatabase();
    case 'local':
      return new LocalDatabase();
    case 'lite':
      return new LiteDatabase();
    default:
      return assertNever(AppConfig.TEST_DB_SOURCE);
  }
}
