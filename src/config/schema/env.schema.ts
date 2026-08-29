import { z } from 'zod';
import { zod } from '@/common/schemas/zod';
import { StringValue } from '@/types/jwt';
import { CacheStores } from '@infra/cache/enum';
import { NodeEnv } from '@/common/enums/node-env.enum';
import { QueueProvider } from '@/common/enums/queue.enum';
import { EmailAdapterEnum } from '@/common/enums/comm-adapter.enum';
import { nNumTimeUnitSchema } from '@/common/schemas/num-time-unit.schema';

export function envSchema() {
  return z
    .object({
      PORT: z.coerce.number().positive().int().default(3001),

      JWT_SECRET: z.string().nonempty(),
      JWT_ACCESS_TOKEN_EXPIRES_IN: nNumTimeUnitSchema().default('1h'),
      JWT_REFRESH_TOKEN_EXPIRES_IN: nNumTimeUnitSchema().default('24h'),

      NODE_ENV: z.enum(Object.values(NodeEnv)),
      APP_ENV: z.enum(['test']).optional(),
      TZ: z.string().nonempty().default('UTC'),

      DATABASE_URL: z.string().nonempty(),

      // Database connection parameters for LocalDatabase test setup
      DB_HOST: z.string().nonempty(),
      DB_PASSWORD: z.string().nonempty(),
      DB_USERNAME: z.string().nonempty(),
      DB_PORT: z.coerce.number().positive().int(),

      API_VERSION: z
        .string()
        .nonempty()
        .refine((val) => !isNaN(Number(val)), 'Must be a numeric string')
        .default('2'),

      // OAuth Configuration
      OAUTH_REDIRECT_URL: z.url(),
      OAUTH_GOOGLE_CLIENT_ID: z.string().nonempty(),
      OAUTH_GOOGLE_CLIENT_SECRET: z.string().nonempty(),
      OAUTH_APP_REDIRECT_URL_CLIENT: z.url(),

      VALID_ORIGINS: z.preprocess(
        (value) =>
          String(value)
            .split(',')
            .map((origin) => origin.trim())
            .filter(Boolean),
        z.array(z.url()),
      ),

      // Slack alert channels
      SLACK_ALERT_CHANNEL_GENERAL: z.string().nonempty(),
      SLACK_ALERT_CHANNEL_SECURITY: z.string().nonempty(),
      SLACK_ALERT_CHANNEL_ENGINEERING: z.string().nonempty(),
      SLACK_ALERT_CHANNEL_FINANCE_OPS: z.string().nonempty(),

      INTERNAL_ALERT_EMAILS: zod.arrayFromString(z.array(z.email()).min(1)),
      INTERNAL_ALERT_PHONE_NUMBERS: zod.arrayFromString(z.array(z.string().nonempty()).min(1)),

      OTP_TTL_IN_SECONDS: z.preprocess((val) => Number(val), z.number().int().positive()).default(300),

      // EMAIL CONFIGURATIONS
      EMAIL_ADAPTER: z.enum(EmailAdapterEnum).default(EmailAdapterEnum.RESEND),
      EMAIL_FROM: z
        .string()
        .nonempty()
        .describe('The default "from" address for outgoing emails. Example: "Acme <onboarding@resend.dev>"'),

      // RESEND CONFIGURATIONS
      RESEND_API_KEY: z.string().nonempty(),

      // REDIS CONFIGURATIONS
      REDIS_QUEUE_URL: z.string().nonempty(),
      REDIS_QUEUE_USE_TLS: z.preprocess((val) => val === 'true', z.boolean()).default(false),

      REDIS_CACHE_URL: z.string().nonempty(),
      REDIS_CACHE_USE_TLS: z.preprocess((val) => val === 'true', z.boolean()).default(false),
      CACHE_STORE: z.enum(Object.values(CacheStores)).default(CacheStores.MEMORY),

      // QUEUE CONFIGURATIONS
      QUEUE_PROVIDER: z.enum(QueueProvider).default(QueueProvider.BULLMQ),

      ENABLE_QUEUE_DASHBOARD: z.preprocess((val) => val === 'true', z.boolean()).default(false),
      QUEUE_DASHBOARD_USER: z.string().nonempty(),
      QUEUE_DASHBOARD_PASSWORD: z.string().nonempty(),

      // CACHE CONFIGURATIONS
      CACHE_TTL_IN_SECONDS: z.preprocess((val) => Number(val), z.number().int().positive()).default(300),

      PROCESS_LIMIT: z.coerce.number().default(1),

      TEST_DB_SOURCE: z.enum(['docker', 'local', 'lite']).default('local'),
      TEST_DB_LITE_SOURCE_STORAGE_MODE: z.enum(['memory', 'file']).default('memory'),
      TEST_DB_LITE_SOURCE_DATA_DIR: z.string().nonempty().optional(),
      TEST_DOCKER_DB_VERSION: z.string().nonempty().default('postgres:17'),
      TEST_DB_MODE: z
        .enum(['local', 'dynamic', 'static'])
        .default('dynamic')
        .describe(
          'If set to local, the test database will not be dropped after tests. If set to dynamic, a new test database will be created for each test run. If set to static, a single test database will be reused across test runs.',
        ),

      VITEST_MAX_WORKERS: z.coerce
        .number()
        .positive()
        .int()
        .default(6)
        .describe(
          'The maximum number of workers to use when running tests with Vitest. Set to 1 if you are using TEST_DB_MODE=local to avoid race conditions.',
        ),
    })
    .transform((env) => {
      if (env.TEST_DB_MODE === 'local' && env.VITEST_MAX_WORKERS > 1) {
        env.VITEST_MAX_WORKERS = 1;
      }

      const JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS = parseTimeUnitToSeconds(env.JWT_ACCESS_TOKEN_EXPIRES_IN);
      const JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS = parseTimeUnitToSeconds(env.JWT_REFRESH_TOKEN_EXPIRES_IN);

      const VALID_ORIGINS = Array.from(new Set([...env.VALID_ORIGINS, new URL(env.OAUTH_APP_REDIRECT_URL_CLIENT).origin]));

      return { ...env, VALID_ORIGINS, JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS, JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS };
    });
}

function parseTimeUnitToSeconds(value: StringValue): number {
  const match = value.trim().match(/^(\d+\.?\d*|\.\d+)\s*([A-Za-z]+)?$/);
  if (!match) {
    throw new Error(`Invalid time unit value: ${value}`);
  }

  const rawNumber = Number(match[1]);
  const rawUnit = match[2]?.toLowerCase();

  if (!rawUnit) return Math.floor(rawNumber);

  if (['ms', 'msec', 'msecs', 'millisecond', 'milliseconds'].includes(rawUnit)) return Math.floor(rawNumber / 1000);
  if (['s', 'sec', 'secs', 'second', 'seconds'].includes(rawUnit)) return Math.floor(rawNumber);
  if (['m', 'min', 'mins', 'minute', 'minutes'].includes(rawUnit)) return Math.floor(rawNumber * 60);
  if (['h', 'hr', 'hrs', 'hour', 'hours'].includes(rawUnit)) return Math.floor(rawNumber * 3600);
  if (['d', 'day', 'days'].includes(rawUnit)) return Math.floor(rawNumber * 86400);
  if (['w', 'week', 'weeks'].includes(rawUnit)) return Math.floor(rawNumber * 604800);
  if (['y', 'yr', 'yrs', 'year', 'years'].includes(rawUnit)) return Math.floor(rawNumber * 31536000);

  throw new Error(`Unsupported time unit in value: ${value}`);
}
