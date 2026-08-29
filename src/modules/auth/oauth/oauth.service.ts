import z from 'zod';
import * as crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { type Request } from 'express';
import { OAuthUser } from './types';
import { getOAuthClient } from './manager';
import { schema } from '@infra/database/schema';
import { Transaction } from '@infra/database/types';
import { AuthService } from '../auth.service';
import { OtpService } from '@/modules/otp/otp.service';
import { OauthRequestError } from '@/common/exceptions';
import { DataSource } from '@infra/database/data-source';
import { UserService } from '@/modules/user/user.service';
import { CacheService } from '@infra/cache/cache.service';
import { ConfigService } from '@/config/config.service';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { BadRequestException, ForbiddenException, Injectable, Logger } from '@nestjs/common';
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
    private readonly authService: AuthService,
    private readonly cacheService: CacheService,
    private readonly configService: ConfigService,
  ) {}

  getAuthUrl(req: Request, referralCode?: string, from?: string): string {
    const provider = this.retrieveProvider(req);
    return getOAuthClient(provider).createAuthUrl({ referralCode, from });
  }

  async linkUser(req: Request): Promise<string> {
    const provider = this.retrieveProvider(req);
    const appRedirectUrl = this.configService.get((env) => env.OAUTH_APP_REDIRECT_URL_CLIENT);

    let from: string | undefined;
    let referralCode: string | undefined;

    try {
      const code = req.query.code as string;
      const state = req.query.state as string;

      if (typeof code !== 'string' || typeof state !== 'string') {
        throw new OauthRequestError('Failed to connect. Please try again.');
      }

      const oauthClient = getOAuthClient(provider);
      const context = oauthClient.getStateContext(state);
      from = context?.from;
      referralCode = context?.referralCode;

      const oauthUser = await oauthClient.fetchUser(code, state);
      oauthUser.email = oauthUser.email.toLowerCase().trim();

      const user = await this.connectUserToAccount(oauthUser, referralCode);

      if (!user.emailVerifiedAt) {
        return this.createRedirectUrl(appRedirectUrl, {
          provider,
          email: user.email,
          from,
          referralCode,
        });
      }

      await this.authService.oauthSignIn(user, req);

      return this.createRedirectUrl(appRedirectUrl, { provider, from, referralCode });
    } catch (error) {
      this.logger.error(error);
      const message = error instanceof Error ? error.message : 'Failed to connect. Please try again.';
      return this.createRedirectUrl(appRedirectUrl, { provider, message, from, referralCode });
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

  private createRedirectUrl(baseUrl: string, query?: Record<string, string | undefined>) {
    const url = new URL(baseUrl);
    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.append(key, value);
        }
      });
    }
    return url.toString();
  }

  private connectUserToAccount(oauthUser: OAuthUser, referralCode?: string) {
    return this.db.transaction(async (trx) => {
      const { email, isVerified } = oauthUser;

      let user = await this.userService.findByIdentifier({ email });

      if (!user) {
        if (!referralCode) throw new BadRequestException('Referral code is required to create a new account.');
        user = await this.userService.createUser({ email, password: this.generateOAuthPassword(), referralCode }, trx);
      }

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

  private generateOAuthPassword() {
    return `Aa1@${crypto.randomBytes(16).toString('hex')}`;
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
