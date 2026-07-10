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
import { BadRequestException, ForbiddenException, Injectable, Logger } from '@nestjs/common';

const cookie_name = 'refresh_token';
const auth_header_name = 'Authorization';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: DataSource,
    private readonly jwtService: JwtService,
    private readonly otpService: OtpService,
    private readonly usersService: UserService,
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

  async signIn(auth: AuthUser, request: Request): Promise<SignInReturn> {
    const accessToken = this.generateToken(auth);
    const refreshToken = this.generateToken(auth, 'refresh');

    await this.authSessionService.register(refreshToken, auth);

    request.res?.setHeader(auth_header_name, `Bearer ${accessToken}`);

    request.res?.cookie(cookie_name, refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'none',
      maxAge: 1000 * 60 * 60 * 24 * 2, // 2 days
    });

    return { accessToken, refreshToken };
  }

  async refreshToken(request: Request) {
    const refreshToken = this.retrieveToken(request, 'refresh');
    if (!refreshToken) throw new ForbiddenException('No refresh token provided');

    const user = await this.authSessionService.find(refreshToken);
    if (!user) throw new ForbiddenException('Invalid refresh token');

    await this.authSessionService.unregister(refreshToken);
    return this.signIn(user, request);
  }

  signOut(request: Request) {
    request.res?.setHeader(auth_header_name, '');
    request.res?.clearCookie(cookie_name);

    const refreshToken = this.retrieveToken(request, 'refresh');
    if (refreshToken) void this.authSessionService.unregister(refreshToken);
  }

  retrieveToken(request: Request, type: 'access' | 'refresh' = 'access'): string | undefined {
    if (type === 'access') {
      const authorization = request.headers['authorization'];
      const token = authorization?.split(' ')[1];
      if (token) return token;

      return request.body?.accessToken;
    } else {
      const token = request.cookies?.[cookie_name];
      if (token) return token;

      return request.body?.refreshToken;
    }
  }

  private generateToken(auth: AuthUser, type: 'access' | 'refresh' = 'access'): string {
    // Time in seconds
    // const exp = type === 'access' ? Date.now() +  60 * 15 : Date.now() +  60 * 60 * 24 * 2;

    const payload: JwtPayload = {
      sub: auth.user.id,
      roles: auth.user.roles,
    };

    return this.jwtService.sign(payload);
  }

  verifyToken(token: string): Promise<JwtPayload> {
    return new Promise((resolve, reject) => {
      try {
        const payload = this.jwtService.verify(token) as JwtPayload;
        resolve(payload);
      } catch (error) {
        reject(error);
      }
    });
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
