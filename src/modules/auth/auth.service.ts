import { type Request } from 'express';
import { SignInReturn } from './interface';
import { encode } from '@/common/utils/encode';
import { OtpService } from '../otp/otp.service';
import { Transaction } from '@infra/database/types';
import { JwtService } from '@/common/jwt/jwt.service';
import { LoginUserRequestDto } from './dto/request.dto';
import { DataSource } from '@infra/database/data-source';
import { UserService } from '@/modules/user/user.service';
import { AuthUser, JwtPayload } from '@/types/guards';
import { AuthSessionService } from './auth-session/auth-session.service';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { AccountStatus } from '@infra/database/enums/account.enum';
import { UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';
import { ConfigService } from '@/config/config.service';
import { BadRequestException, ForbiddenException, Injectable, Logger } from '@nestjs/common';

const COOKIE_NAME = 'refresh_token';
const HEADER_AUTHORIZATION = 'Authorization';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: DataSource,
    private readonly jwtService: JwtService,
    private readonly otpService: OtpService,
    private readonly usersService: UserService,
    private readonly configService: ConfigService,
    private readonly authSessionService: AuthSessionService,
  ) {}
  async login(dto: LoginUserRequestDto, request: Request, trx?: Transaction): Promise<SignInReturn> {
    if (!trx) return this.db.transaction((tx) => this.login(dto, request, tx));

    const user = await this.usersService.findByIdentifier({ email: dto.email });
    if (!user) throw new BadRequestException('Invalid email or password');

    if (!user.passwordHash) throw new BadRequestException('Invalid email or password');

    const isValid = await encode.verifyHash(dto.password, user.passwordHash);
    if (!isValid) throw new BadRequestException('Invalid email or password');

    return this.processSignIn(user, dto, request, trx);
  }

  async updateSession(auth: AuthUser, dto: { slug?: string; termId?: string }, request: Request): Promise<SignInReturn> {
    return this.db.transaction((trx) => this.processSignIn(auth.user, dto, request, trx));
  }

  async oauthSignIn(user: User, request: Request): Promise<SignInReturn> {
    return this.db.transaction((trx) => this.processSignIn(user, {}, request, trx));
  }

  async signIn(auth: AuthUser, request: Request, refreshToken?: string): Promise<SignInReturn> {
    const accessToken = this.generateToken(auth, 'access');

    if (!refreshToken) {
      refreshToken = this.generateToken(auth, 'refresh');
      await this.authSessionService.register(refreshToken, 'refresh', auth);
    }

    request.res?.setHeader(HEADER_AUTHORIZATION, `Bearer ${accessToken}`);

    request.res?.cookie(COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'none',
      maxAge: this.configService.get((env) => env.JWT_REFRESH_TOKEN_EXPIRES_IN_SECONDS * 1000),
    });

    return { accessToken, refreshToken };
  }

  async refreshToken(request: Request) {
    const refreshToken = this.retrieveToken(request, 'refresh');
    if (!refreshToken) throw new ForbiddenException('No refresh token provided');

    await this.jwtService.verify(refreshToken).catch((error) => {
      const e = error as Error;
      throw new ForbiddenException(`Token verification failed: ${e.message}`);
    });

    const user = await this.authSessionService.find(refreshToken, 'refresh');
    if (!user) throw new ForbiddenException('Invalid refresh token');

    this.logger.debug(`Refreshing session for user ${user.user.id} with refresh token`);
    return this.signIn(user, request, refreshToken);
  }

  async signOut(request: Request): Promise<void> {
    request.res?.setHeader(HEADER_AUTHORIZATION, '');
    request.res?.clearCookie(COOKIE_NAME);

    const refreshToken = this.retrieveToken(request, 'refresh');
    if (!refreshToken) return;

    await this.authSessionService.unregister(refreshToken, 'refresh');
  }

  retrieveToken(request: Request, type: 'access' | 'refresh' = 'access'): string | undefined {
    if (type === 'access') {
      const authorization = request.headers['authorization'];
      const token = authorization?.split(' ')[1];
      if (token) return token;

      return request.body?.accessToken;
    } else {
      const token = request.cookies?.[COOKIE_NAME];
      if (token) return token;

      return request.body?.refreshToken;
    }
  }

  private generateToken(auth: AuthUser, type: 'access' | 'refresh' = 'access'): string {
    const payload: JwtPayload = {
      sub: auth.user.id,
      roles: auth.user.roles,
    };

    return this.jwtService.sign(payload, type);
  }

  verifyToken(token: string): Promise<JwtPayload> {
    return this.jwtService.verify<JwtPayload>(token);
  }

  async processSignIn(
    user: User,
    dto: { slug?: string; termId?: string },
    request: Request,
    trx: Transaction,
  ): Promise<SignInReturn> {
    const auth: AuthUser = { user };

    if (user.accountStatus !== AccountStatus.ACTIVE && user.accountStatus !== AccountStatus.PENDING) {
      throw new BadRequestException('User account is not active. Please contact support.');
    }

    if (user.accountStatus === AccountStatus.PENDING) {
      await this.otpService.saveAccountVerificationSig(user);
      await this.otpService.sendOtp(user.email, UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING);
      throw new ForbiddenException('Account not verified');
    }

    if (user.accountStatus === AccountStatus.ACTIVE && !user.emailVerifiedAt) {
      user.emailVerifiedAt = new Date();
      user = await this.usersService.performPostVerificationUpdate(user, trx);
    }

    return this.signIn(auth, request);
  }
}

type User = UserSchema.Full;
