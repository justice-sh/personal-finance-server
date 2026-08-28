import { ForbiddenException, Injectable } from '@nestjs/common';
import { type AuthUser } from '@/types/guards';
import { CacheService } from '@/infrastructure/cache/cache.service';
import { JwtType } from '@/types/jwt';
import { JwtService } from '@/common/jwt/jwt.service';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class AuthSessionService {
  constructor(
    private readonly cache: CacheService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(token: string, type: JwtType, auth: AuthUser): Promise<void> {
    await this.jwtService.verify(token).catch((error) => {
      const e = error as Error;
      throw new ForbiddenException(`Token verification failed: ${e.message}`);
    });

    await this.cache.set(this.cacheKey(token, type), auth, this.getTTLSeconds(type));
  }

  async find(token: string, type: JwtType): Promise<AuthUser | undefined> {
    const user = await this.cache.get<AuthUser>(this.cacheKey(token, type));
    return user;
  }

  async unregister(token: string, type: JwtType): Promise<void> {
    await this.cache.delete(this.cacheKey(token, type));
  }

  private cacheKey(token: string, type: JwtType): string {
    return `auth-session:${type}:${token}`;
  }

  private getTTLSeconds(type: JwtType): number {
    const ENV = this.configService.get((env) => env);

    if (type === 'access') {
      return ENV.JWT_ACCESS_TOKEN_EXPIRES_IN_SECONDS;
    }

    return ENV.JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS;
  }
}
