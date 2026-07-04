import { citext } from '../custom';
import { DrizzleColumn, InferRelations } from '../types';
import { pgHelper } from '../utils/column.helpers';
import { userProfile } from './user-profile.schema';
import { oauthAccount } from './oauth-account.schema';
import { snakeCase, varchar } from 'drizzle-orm/pg-core';
import { pgUserRole, UserRole } from '../enums/user.enum';
import { AccountStatus, pgAccountStatus } from '../enums/account.enum';

export const user = snakeCase.table('users', {
  id: pgHelper.id().defaultRandom().notNull().primaryKey(),
  email: citext().notNull().unique(),
  phoneNumber: citext().unique(),
  passwordHash: varchar({ length: 255 }),
  referralCode: citext().unique(),
  accountStatus: pgAccountStatus().notNull().default(AccountStatus.PENDING),
  /**
   * Only UserRole and SystemUserRole are allowed here. SchoolUserRole are assigned per school membership.
   * - Enforced by a DB constraint.
   */
  roles: pgUserRole().array().default([UserRole.USER]).notNull(),

  referrerId: pgHelper.id().references(
    () => {
      const id = user.id as unknown;
      return id as DrizzleColumn;
    },
    { onDelete: 'set null' },
  ),
  profileId: pgHelper
    .id()
    .unique()
    .references(
      () => {
        const id = userProfile.id as unknown;
        return id as DrizzleColumn;
      },
      { onDelete: 'set null' },
    ),
  createdAt: pgHelper.createdAt(),
  updatedAt: pgHelper.updatedAt(),
  lastLoginAt: pgHelper.timestamp(),
  emailVerifiedAt: pgHelper.timestamp(),
  phoneNumberVerifiedAt: pgHelper.timestamp(),
});

export namespace User {
  export type Relation = InferRelations<'user'>;
  export type Select = typeof user.$inferSelect;
  export type Insert = typeof user.$inferInsert;
  export type Full = Select & Relation;
}
