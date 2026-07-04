import { Logger } from '@nestjs/common';
import { stringUtil } from '@/common/utils/string';
import { timestamp, uuid } from 'drizzle-orm/pg-core';

const logger = new Logger('PGHelper');

export const pgHelper = {
  createdAt: () => timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: () => timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  timestamp: () => timestamp({ withTimezone: true }),
  id: () => uuid(),
  primaryKey: () => uuid().primaryKey().defaultRandom(),
  formatConstraintName: (columnName: string) => `${stringUtil.toSnakeCase(columnName)}_constraint`,
  formatName: (suffix: 'constraint' | 'unique' | 'fk', tableName: string, ...columns: { name: string }[]) => {
    const columnPart = columns.map((col) => col.name).join('_');
    const name = `${stringUtil.toSnakeCase(tableName)}_${stringUtil.toSnakeCase(columnPart)}_${suffix}`;
    logger.debug(name);
    return name;
  },
};
