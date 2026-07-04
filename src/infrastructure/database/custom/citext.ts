import { customType } from 'drizzle-orm/pg-core';

// Remember to add `CREATE EXTENSION IF NOT EXISTS citext;` in the .sql/generated-migration files.

export const citext = customType<{ data: string }>({
  dataType() {
    return 'citext';
  },
});
