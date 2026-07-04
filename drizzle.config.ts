import { defineConfig } from 'drizzle-kit';
import { AppConfig } from '@/config/config.service';

export default defineConfig({
  out: './drizzle',
  schema: './src/infrastructure/database/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: AppConfig.DATABASE_URL,
  },
});
