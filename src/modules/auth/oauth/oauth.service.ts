import z from 'zod';
import { eq } from 'drizzle-orm';
import { type Request } from 'express';
import { OAuthUser } from './types';
import { getOAuthClient } from './manager';
import { schema } from '@infra/database/schema';
import { Transaction } from '@infra/database/types';
import { OtpService } from '@/modules/otp/otp.service';
import { OauthRequestError } from '@/common/exceptions';
import { DataSource } from '@infra/database/data-source';
import { UserService } from '@/modules/user/user.service';
import { CacheService } from '@infra/cache/cache.service';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { AccountStatus } from '@infra/database/enums/account.enum';
import { OAuthProvider } from '@infra/database/schemas/oauth-account.schema';
import { UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';

@Injectable()
export class OAuthService {
  private logger: Logger = new Logger(OAuthService.name);

  constructor(
    private readonly db: DataSource,
    private readonly otpService: OtpService,
    private readonly userService: UserService,
    private readonly cacheService: CacheService,
  ) {}

  getAuthUrl(req: Request): string {
    const provider = this.retrieveProvider(req);
    return getOAuthClient(provider).createAuthUrl();
  }

  async linkUser(req: Request) {
    const provider = this.retrieveProvider(req);
    const code = req.query.code as string;
    const state = req.query.state as string;

    if (typeof code !== 'string' || typeof state !== 'string') {
      throw new OauthRequestError('Failed to connect. Please try again.');
    }

    try {
      const oauthUser = await getOAuthClient(provider).fetchUser(code, state);
      oauthUser.email = oauthUser.email.toLowerCase().trim();

      return this.connectUserToAccount(oauthUser);
    } catch (error) {
      this.logger.error(error);
      throw new OauthRequestError('Failed to connect. Please try again.');
    }
  }

  async verifyOAuthAccount() {
    throw new Error('Method not implemented.');
  }

  getCachedOAuthUser(email: string, provider: OAuthProvider) {
    return this.cacheService.get<OAuthUser>(`otp:unverified-oauth:${email}:${provider}`);
  }

  private retrieveProvider(req: Request): OAuthProvider {
    let p = req.params.provider;
    if (Array.isArray(p)) p = p[0];
    const rawProvider = p?.toUpperCase();
    return z.enum(Object.values(OAuthProvider)).parse(rawProvider);
  }

  private connectUserToAccount(oauthUser: OAuthUser) {
    return this.db.transaction(async (trx) => {
      const { email, isVerified } = oauthUser;

      let user = await this.userService.findByIdentifier({ email });

      if (!user) throw new ForbiddenException('No account found with the provided email.');

      if (user.accountStatus !== AccountStatus.ACTIVE && user.accountStatus !== AccountStatus.PENDING) {
        throw new ForbiddenException('User account is not active. Please contact support.');
      }

      if (!isVerified && !user.emailVerifiedAt) {
        await this.cacheUserForVerification(oauthUser);
        await this.otpService.sendOtp(email, UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING);
        return user;
      }

      const emailVerifiedAt = user.emailVerifiedAt || new Date();
      user = await this.userService.performPostVerificationUpdate({ ...user, emailVerifiedAt }, trx);

      await this.createOrUpdateOauthAccount(trx, user, oauthUser);

      return user;
    });
  }

  private cacheUserForVerification(oauthUser: OAuthUser) {
    const { email, provider } = oauthUser;
    return this.cacheService.set(`otp:unverified-oauth:${email}:${provider}`, oauthUser);
  }

  private async createOrUpdateOauthAccount(trx: Transaction, user: User, oauthUser: OAuthUser) {
    const { id, provider } = oauthUser;

    const oauthAccount = await trx.query.oauthAccount.findFirst({
      where: { provider, userId: user.id },
    });

    if (oauthAccount) {
      await trx
        .update(schema.oauthAccount)
        .set({ lastUsedAt: new Date() })
        .where(eq(schema.oauthAccount.id, oauthAccount.id));
    } else {
      const isPrimary = !(await trx.query.oauthAccount.findFirst({ where: { userId: user.id } }));

      await trx.insert(schema.oauthAccount).values({ provider, providerAccountId: id, userId: user.id, isPrimary });
    }
  }
}

type User = UserSchema.Full;
