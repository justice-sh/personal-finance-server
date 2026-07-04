import { BinaryOperator, BuildRelationResult, SQL, SQLWrapper, TableRelationalConfig } from 'drizzle-orm';
import { relations, schema } from '../schema';
import { Nullish } from '@/types/utils';
import { PgColumn } from 'drizzle-orm/pg-core';
import { PostgresJsDatabase, PostgresJsQueryResultHKT } from 'drizzle-orm/postgres-js';

/**
 * 🛠️ Schema Type
 *
 * Represents the complete Drizzle schema extracted from the defined schema object.
 */
export type Schema = typeof schema;

/**
 * 🛠️ FullRelationalSchema Type
 *
 * Represents the schema with all tables and their relations extracted.
 */
type FullRelationalSchema = typeof relations;

/**
 * 🛠️ Transaction Type
 *
 * Represents a Drizzle PgTransaction for the defined schema.
 */
type BaseDatabase = PostgresJsDatabase<FullRelationalSchema>;

export type Transaction = Parameters<Parameters<BaseDatabase['transaction']>[0]>[0];

/**
 * 🛠️ Database Type
 *
 * Represents the Drizzle PostgresJsDatabase instance for the defined schema.
 */
export type Database = BaseDatabase & {
  schema: Schema;
};

/**
 * 🛠️ DBOrTrx Type
 *
 * Union type representing either the Database instance or a Transaction.
 */
export type DBOrTrx = Database | Transaction;

/**
 * 🛠️ InferRelations Utility
 *
 * Generates the Drizzle relations object for the table identified by key 'K',
 * allowing all relations to be optional.
 *
 * @template K - The string literal key of the table (e.g., 'users').
 */
export type InferRelations<K extends keyof FullRelationalSchema> = Nullish<
  BuildRelationResult<
    FullRelationalSchema,
    IncludeAllRelations<FullRelationalSchema[K]>,
    FullRelationalSchema[K]['relations']
  >
>;

/**
 * 🛠️ InferWith Utility
 *
 * Generates the Drizzle 'with' object for the table identified by key 'K',
 * allowing all relations to be included as `true` or `undefined`.
 *
 * @template K - The string literal key of the table (e.g., 'users').
 */
export type InferWith<K extends keyof FullRelationalSchema> = Partial<IncludeAllRelations<FullRelationalSchema[K]>>;

/**
 * 🛠️ InferDeepWith Utility
 *
 * Generates the deeply nested Drizzle 'with' object for the table identified by key 'K',
 * allowing fields to be `true | { with: ... } | undefined`.
 *
 * @template K - The string literal key of the table (e.g., 'users').
 */
export type InferDeepWith<K extends keyof FullRelationalSchema> = Partial<IncludeAllRelations<FullRelationalSchema[K]>>;

/** * 🛠️ IncludeAllRelations Utility
 *
 * Constructs a type that includes all relations of a given TableRelationalConfig as `true`.
 */
type IncludeAllRelations<T extends TableRelationalConfig> = {
  [K in keyof T['relations']]: true;
};

export type DrizzleOperators = {
  lte: BinaryOperator;
  eq: BinaryOperator;
  or: (...conditions: (SQLWrapper | undefined)[]) => SQL | undefined;
  gte: BinaryOperator;
  isNull: (value: SQLWrapper) => SQL;
};

export type DrizzleColumn = PgColumn;
