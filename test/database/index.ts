import { TestDatabase } from './database.type';
import { LocalDatabase } from './instance/local.db';
import { AppConfig } from '@/config/config.service';
import { DockerDatabase } from './instance/docker.db';

export function getTestDatabase(): TestDatabase {
  switch (AppConfig.TEST_DB_SOURCE) {
    case 'docker':
      return new DockerDatabase();
    case 'local':
      return new LocalDatabase();
    default:
      throw new Error(`Unsupported TEST_DB_SOURCE: ${AppConfig.TEST_DB_SOURCE}`);
  }
}
