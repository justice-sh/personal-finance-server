import { TestDatabase } from '../database.type';
import { AppConfig } from '@/config/config.service';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';

export class DockerDatabase extends TestDatabase {
  private container: StartedPostgreSqlContainer;

  constructor() {
    super();
    this.container = undefined as unknown as StartedPostgreSqlContainer;
  }

  protected async doSetup(): Promise<{ connectionString: string }> {
    this.container = await new PostgreSqlContainer(AppConfig.TEST_DOCKER_DB_VERSION).start();

    return { connectionString: this.container.getConnectionUri() };
  }

  async teardown(): Promise<void> {
    if (this.container) await this.container.stop();
  }
}
