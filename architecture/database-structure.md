# Database Structure (Server)

This document describes the current PostgreSQL database structure defined in the server project.

## Source of Truth

- Drizzle schema entry: `src/infrastructure/database/schema.ts`
- Table definitions: `src/infrastructure/database/schemas/*.schema.ts`
- Relations map: `src/infrastructure/database/relations.ts`
- Drizzle config: `drizzle.config.ts`

## High-Level Overview

The current database model contains:

- 3 tables:
  - `users`
  - `user_profiles`
  - `oauth_accounts`
- 3 PostgreSQL enums:
  - `account_status`
  - `user_role`
  - `oauth_provider`
- 1 custom PostgreSQL type usage:
  - `citext` (case-insensitive text)

## Extensions and Custom Types

### CITEXT

Several fields use `citext` (custom Drizzle type), so migrations must ensure:

```sql
CREATE EXTENSION IF NOT EXISTS citext;
```

## Enums

### account_status

Values:

- `ACTIVE`
- `PENDING`
- `INACTIVE`
- `SUSPENDED`
- `DEACTIVATED`

Default used by `users.account_status`: `PENDING`

### user_role

Values:

- `USER`

Default used by `users.roles`: `['USER']`

### oauth_provider

Values:

- `GOOGLE`

## Tables

### users

Purpose:

- Core identity/account table.

Columns:

- `id` UUID, PK, not null, default random
- `email` CITEXT, not null, unique
- `phone_number` CITEXT, unique, nullable
- `password_hash` VARCHAR(255), nullable
- `referral_code` CITEXT, unique, nullable
- `account_status` account_status enum, not null, default `PENDING`
- `roles` user_role[], not null, default `['USER']`
- `referrer_id` UUID, nullable, FK -> `users.id` (`ON DELETE SET NULL`)
- `profile_id` UUID, unique, nullable, FK -> `user_profiles.id` (`ON DELETE SET NULL`)
- `created_at` timestamptz, not null, default now
- `updated_at` timestamptz, auto-updated on write
- `last_login_at` timestamptz, nullable
- `email_verified_at` timestamptz, nullable
- `phone_number_verified_at` timestamptz, nullable

Notable constraints:

- Self-reference for referral tree (`referrer_id`)
- One-to-one link to profile via unique `profile_id`

### user_profiles

Purpose:

- Extended user profile and personal details.

Columns:

- `id` UUID, PK, not null, default random
- `user_id` UUID, not null, unique, FK -> `users.id` (`ON DELETE CASCADE`)
- `title` CITEXT, nullable
- `first_name` CITEXT, not null
- `last_name` CITEXT, not null
- `middle_name` CITEXT, nullable
- `state` TEXT, nullable
- `lga` TEXT, nullable
- `place` TEXT, nullable
- `location` TEXT, nullable
- `location_number` TEXT, nullable
- `address_description` TEXT, nullable
- `created_at` timestamptz, not null, default now
- `updated_at` timestamptz, auto-updated on write

Notable constraints:

- Enforces one profile per user with unique `user_id`

### oauth_accounts

Purpose:

- OAuth identity mappings for users.

Columns:

- `id` UUID, PK, not null, default random
- `is_primary` boolean, not null, default `false`
- `created_at` timestamptz, not null, default now
- `updated_at` timestamptz, auto-updated on write
- `last_used_at` timestamptz, not null, default now
- `user_id` UUID, not null, FK -> `users.id`
- `provider` oauth_provider enum, not null
- `provider_account_id` TEXT, not null, unique

Indexes and unique constraints:

- Index on `user_id`
- Unique (`user_id`, `provider`)
- Unique (`provider`, `provider_account_id`)

## Relations (Drizzle defineRelations)

Defined centrally in `src/infrastructure/database/relations.ts`.

- `user.referrals`: one user -> many users through `users.referrer_id`
- `user.referrer`: many users -> one user through `users.referrer_id`
- `user.profile`: one user -> one user_profile through `users.profile_id`
- `user.oauthAccounts`: one user -> many oauth_accounts through `oauth_accounts.user_id`
- `userProfile.user`: one user_profile -> one user through `user_profiles.user_id`
- `oauthAccount.user`: many oauth_accounts -> one user through `oauth_accounts.user_id`

## ERD (Current Model)

```mermaid
erDiagram
  USERS {
    uuid id PK
    citext email UK
    citext phone_number UK
    varchar password_hash
    citext referral_code UK
    account_status account_status
    user_role[] roles
    uuid referrer_id FK
    uuid profile_id UK,FK
    timestamptz created_at
    timestamptz updated_at
    timestamptz last_login_at
    timestamptz email_verified_at
    timestamptz phone_number_verified_at
  }

  USER_PROFILES {
    uuid id PK
    uuid user_id UK,FK
    citext title
    citext first_name
    citext last_name
    citext middle_name
    text state
    text lga
    text place
    text location
    text location_number
    text address_description
    timestamptz created_at
    timestamptz updated_at
  }

  OAUTH_ACCOUNTS {
    uuid id PK
    boolean is_primary
    timestamptz created_at
    timestamptz updated_at
    timestamptz last_used_at
    uuid user_id FK
    oauth_provider provider
    text provider_account_id UK
  }

  USERS ||--o{ OAUTH_ACCOUNTS : has
  USERS ||--o| USER_PROFILES : profile
  USERS ||--o{ USERS : refers
```

## Database Initialization and Migration Notes

Drizzle configuration:

- Output directory: `./drizzle`
- Schema entrypoint: `./src/infrastructure/database/schema.ts`

Common commands:

- Generate migration files: `pnpm db:gen`
- Apply migrations: `pnpm db:mig`
- Push schema (non-migration flow): `pnpm db:push`

## Runtime Wiring

- The database is created via `drizzle(connectionString, { relations })`
- `schema` is attached to the DB object for typed access (`database.schema = schema`)
- Database dependency token is exposed by `DatabaseModule` through `DataSource`

## Notes for Future Finance Modules

The current schema appears focused on authentication and user identity. Finance-domain tables (transactions, budgets, pots, recurring bills) are not yet present in the database schema entrypoint and should be documented here when added.
