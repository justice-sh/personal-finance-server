import { user } from './user.schema';
import { InferRelations } from '../types';
import { pgHelper } from '../utils/column.helpers';
import { boolean, index, pgEnum, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';

export enum OAuthProvider {
  GOOGLE = 'GOOGLE',
}

export const pgOauthProvider = pgEnum('oauth_provider', Object.values(OAuthProvider) as [OAuthProvider]);

export const oauthAccount = pgTable(
  'oauth_accounts',
  {
    id: pgHelper.id().defaultRandom().notNull().primaryKey(),
    isPrimary: boolean().notNull().default(false),
    createdAt: pgHelper.createdAt(),
    updatedAt: pgHelper.updatedAt(),
    lastUsedAt: pgHelper.createdAt(),
    userId: pgHelper
      .id()
      .notNull()
      .references(() => user.id),
    provider: pgOauthProvider().notNull(),
    providerAccountId: text().notNull().unique(),
  },
  (table) => [
    index().on(table.userId),
    uniqueIndex().on(table.userId, table.provider),
    uniqueIndex().on(table.provider, table.providerAccountId),
  ],
);

export namespace OAuthAccount {
  export type Relation = InferRelations<'oauthAccount'>;
  export type Select = typeof oauthAccount.$inferSelect;
  export type Insert = typeof oauthAccount.$inferInsert;
  export type Full = Select & Relation;
}
