import { AuthSessionService } from './auth-session.service';
import { CacheService } from '@/infrastructure/cache/cache.service';
import { JwtService } from '@/common/jwt/jwt.service';
import { ConfigService } from '@/config/config.service';
import { describe, expect, it, vi } from 'vitest';

describe('AuthSessionService', () => {
  const cacheService = {
    set: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  } as unknown as CacheService;

  const jwtService = {
    verify: vi.fn().mockResolvedValue({}),
  } as unknown as JwtService;

  const configService = {
    get: vi.fn().mockReturnValue({
      JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS: 3600,
      JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS: 86400,
    }),
  } as unknown as ConfigService;

  const service = new AuthSessionService(cacheService, jwtService, configService);

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
