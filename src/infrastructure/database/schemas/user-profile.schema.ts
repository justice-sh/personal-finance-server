import { citext } from '../custom';
import { user } from './user.schema';
import { InferRelations } from '../types';
import { pgHelper } from '../utils/column.helpers';
import { pgTable, text } from 'drizzle-orm/pg-core';

export const userProfile = pgTable('user_profiles', {
  id: pgHelper.id().defaultRandom().primaryKey().notNull(),
  userId: pgHelper
    .id()
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  title: citext(),
  firstName: citext().notNull(),
  lastName: citext().notNull(),
  middleName: citext(),
  state: text(),
  lga: text(),
  place: text(),
  location: text(),
  locationNumber: text(),
  addressDescription: text(),
  createdAt: pgHelper.createdAt(),
  updatedAt: pgHelper.updatedAt(),
});

export namespace UserProfile {
  export type Relation = InferRelations<'userProfile'>;
  export type Select = typeof userProfile.$inferSelect;
  export type Insert = typeof userProfile.$inferInsert;
  export type Full = Select & Relation;
}
