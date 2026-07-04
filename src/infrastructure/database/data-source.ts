import { Database } from './types';
import { getDatabase } from './utils/get-db.util';
import { AppConfig } from '@/config/config.service';

const { database } = getDatabase(AppConfig.DATABASE_URL);

export const dataSource = database;

/**
 * Class-Interface Injection or using a Dummy Class as a Token
 *
 * DataSource class for dependency injection.
 *
 * This class acts as a token for the actual database connection instance.
 * It does not contain any logic itself.
 * The actual database instance is provided in the DatabaseModule.
 *
 * @export DataSource
 * @class DataSource
 * @implements {Database}
 */
export abstract class DataSource {}

export interface DataSource extends Database {}
