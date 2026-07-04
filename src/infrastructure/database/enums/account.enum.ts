import { pgEnum } from 'drizzle-orm/pg-core';

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  DEACTIVATED = 'DEACTIVATED',
}

export const pgAccountStatus = pgEnum('account_status', Object.values(AccountStatus) as [AccountStatus]);

export enum Country {
  NG = 'NG',
}
