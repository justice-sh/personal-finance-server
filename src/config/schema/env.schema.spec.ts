import { envSchema } from './env.schema';
import { fromZodError } from 'zod-validation-error';

function createEnv(overrides: Record<string, string> = {}) {
  return {
    JWT_SECRET: 'secret',
    NODE_ENV: 'development',
    DATABASE_URL: 'postgres://postgres:postgres@localhost:5432/personal_finance',
    DB_HOST: 'localhost',
    DB_PASSWORD: 'postgres',
    DB_USERNAME: 'postgres',
    DB_PORT: '5432',
    OAUTH_REDIRECT_URL: 'https://api.example.com/oauth/',
    OAUTH_GOOGLE_CLIENT_ID: 'google-client-id',
    OAUTH_GOOGLE_CLIENT_SECRET: 'google-client-secret',
    OAUTH_APP_REDIRECT_URL_CLIENT: 'https://app.example.com/dashboard',
    OAUTH_APP_REDIRECT_URL_ADMIN: 'https://admin.example.com/dashboard',
    VALID_ORIGINS: 'https://existing.example.com, https://app.example.com',
    SLACK_ALERT_CHANNEL_GENERAL: 'general',
    SLACK_ALERT_CHANNEL_SECURITY: 'security',
    SLACK_ALERT_CHANNEL_ENGINEERING: 'engineering',
    SLACK_ALERT_CHANNEL_FINANCE_OPS: 'finance-ops',
    INTERNAL_ALERT_EMAILS: 'alerts@example.com',
    INTERNAL_ALERT_PHONE_NUMBERS: '+10000000000',
    EMAIL_FROM: 'Finance <noreply@example.com>',
    RESEND_API_KEY: 're_123',
    REDIS_QUEUE_URL: 'redis://localhost:6379/0',
    REDIS_CACHE_URL: 'redis://localhost:6379/1',
    QUEUE_DASHBOARD_USER: 'admin',
    QUEUE_DASHBOARD_PASSWORD: 'password',
    ...overrides,
  };
}

describe('envSchema', () => {
  it('should normalize valid origins and include client app origin once', () => {
    const result = envSchema().safeParse(
      createEnv({
        VALID_ORIGINS:
          'https://existing.example.com, https://app.example.com, https://admin.example.com, https://existing.example.com',
      }),
    );

    expect(result.success).toBe(true);
    if (!result.success) {
      throw new Error(fromZodError(result.error).message);
    }

    expect(result.data.VALID_ORIGINS).toEqual([
      'https://existing.example.com',
      'https://app.example.com',
      'https://admin.example.com',
    ]);
  });

  it('should apply timezone and JWT expiry defaults', () => {
    const result = envSchema().safeParse(createEnv());

    expect(result.success).toBe(true);
    if (!result.success) {
      throw new Error(fromZodError(result.error).message);
    }

    expect(result.data.TZ).toBe('UTC');
    expect(result.data.JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS).toBe(3600);
    expect(result.data.JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS).toBe(86400);
  });
});
