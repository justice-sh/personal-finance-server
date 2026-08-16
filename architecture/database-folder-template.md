# Database Refactor Guide (Latest Drizzle RC)

Use this document as a direct instruction template for an agent when refactoring another project.

## Refactor Goal

I updated Drizzle ORM to the latest RC version. Refactor schema definitions and usage to match the update, and reorganize the database layer into a flatter structure.

Rules:

- all enums stay in `/enums`
- all types/interfaces stay in `/types`
- all schemas stay in `/schema`
- all utilities stay in `/utils`
- each of those directories has a barrel `index.ts`
- root `schema.ts` consumes direct schema imports

## Target Folder Structure

```text
src/infrastructure/database/
    custom/
        citext.ts
        custom-jsonb.ts
        index.ts
    enums/
        account.enum.ts
        currency.enum.ts
        drizzle.enum.ts
        user.enum.ts
        index.ts
    types/
        drizzle.ts
        with-option.ts
        index.ts
    schema/
        user.schema.ts
        user-profile.schema.ts
        oauth-account.schema.ts
        index.ts
    utils/
      column.helpers.ts
      get-db.util.ts
      trx-predicate.ts
      index.ts
    data-source.ts
    database.module.ts
    relations.ts
    schema.ts
    index.ts
```

## Barrel Files

`enums/index.ts`

```ts
export * from './drizzle.enum';
export * from './user.enum';
export * from './account.enum';
export * from './currency.enum';
```

`types/index.ts`

```ts
export * from './drizzle';
export * from './with-option';
```

`schema/index.ts`

```ts
export * from './user.schema';
export * from './user-profile.schema';
export * from './oauth-account.schema';
```

`index.ts` (database root)

```ts
export * from './enums';
export * from './schema';
export * from './types';
export * from './utils';
```

## Direct Schema Consumption

`schema.ts` should import table definitions directly from `/schema` and compose one object:

```ts
import * as enums from './enums';
import { oauthAccount, user, userProfile } from './schema';

export const schema = {
  user,
  userProfile,
  oauthAccount,
  ...enums,
};

export { relations } from './relations';
```

## Relations Definition (Latest RC Style)

Use one centralized relations file:

```ts
import { defineRelations } from 'drizzle-orm';
import { oauthAccount, user, userProfile } from './schema';

export const relations = defineRelations({ user, userProfile, oauthAccount }, (r) => ({
  user: {
    referrals: r.many.user({ from: r.user.id, to: r.user.referrerId }),
    oauthAccounts: r.many.oauthAccount({ from: r.user.id, to: r.oauthAccount.userId }),
    referrer: r.one.user({ from: r.user.referrerId, to: r.user.id }),
    profile: r.one.userProfile({ from: r.user.profileId, to: r.userProfile.id }),
  },
  userProfile: {
    user: r.one.user({ from: r.userProfile.userId, to: r.user.id }),
  },
  oauthAccount: {
    user: r.one.user({ from: r.oauthAccount.userId, to: r.user.id }),
  },
}));
```

## Self-Reference Example (Required)

Keep the self-reference in `user.schema.ts` exactly with this pattern:

```ts
referrerId: pgHelper.id().references(
        () => {
            const id = user.id as unknown;
            return id as DrizzleColumn;
        },
        { onDelete: 'set null' },
    ),
```

## DB Construction Pattern

`utils/get-db.util.ts`

```ts
import { relations, schema } from '../schema';
import { Database } from '../types';
import { drizzle } from 'drizzle-orm/postgres-js';

export function getDatabase(connectionString: string): { database: Database } {
  const database = drizzle(connectionString, { relations }) as unknown as Database;

  database.schema = schema;

  return { database };
}
```

## Agent Execution Checklist

1. Create `/enums`, `/types`, `/schema`, and `/utils` folders with barrel files.
2. Move all enum files into `/enums` and update imports.
3. Move all DB interfaces/types into `/types` and update imports.
4. Move all table schemas into `/schema` and update imports.
5. Move all DB utility files into `/utils` and update imports.
6. Update `relations.ts` imports to `./schema` and keep `defineRelations` centralized.
7. Update root `schema.ts` to use direct schema imports and export `{ relations }`.
8. Update `utils/get-db.util.ts`, `data-source.ts`, and any repository/service imports.
9. Run typecheck and tests, then fix all path/import regressions.
