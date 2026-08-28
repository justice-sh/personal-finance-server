import * as dorm from 'drizzle-orm';
import { encode } from '@/common/utils/encode';
import { schema } from '@infra/database/schema';
import { OtpService } from '../otp/otp.service';
import { DBOrTrx } from '@infra/database/types';
import { StrictOmit } from '@/types/utils';
import { DataSource } from '@infra/database/data-source';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { CacheService } from '@infra/cache/cache.service';
import { EventService } from '@/common/events/event.service';
import { WithOption } from '@infra/database/types/with-option';
import { CodeType, generator } from '@/common/utils/generator';
import { getDeterministicCacheKey } from '@/common/utils/cache-key';
import { InvalidOTPEvent } from '@/common/events/contracts/otp-events';
import { BadRequestException, ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { AccountStatus } from '@infra/database';
import { UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';
import {
  CreateUserDto,
  ForgotPasswordDto,
  ResendVerifyOtpDto,
  ResetPasswordDto,
  VerifyUserDto,
} from './dto/user-request.dto';
import { UserCreatedEvent, UserNotFoundEvent, UserNotActiveEvent } from '@/common/events/contracts/user-events';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly db: DataSource,
    private readonly otpService: OtpService,
    private readonly eventService: EventService,
    private readonly cacheService: CacheService,
  ) {}

  async createUser(dto: CreateUserDto, db: DBOrTrx = this.db): Promise<User> {
    const existingUser = await this.findByIdentifier({ email: dto.email });
    if (existingUser) throw new BadRequestException('Email already exists');

    const referrer = await this.findByIdentifier({ referralCode: dto.referralCode });
    if (dto.referralCode && !referrer) throw new BadRequestException('Invalid referral code');

    const data: InsertUser = { email: dto.email };

    if (dto.password) data.passwordHash = await encode.hash(dto.password);
    if (referrer) data.referrerId = referrer.id;

    const [user] = await db.insert(schema.user).values(data).returning();

    await this.otpService.saveAccountVerificationSig(user);

    const event = new UserCreatedEvent(user);
    this.eventService.emit(event); // TODO: think about when user is created during oauth (e.g.: google) sign-in

    return user;
  }

  async verifyUser({ email, code }: VerifyUserDto) {
    const isValid = await this.otpService.verifyOTP(email, code, UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING);
    if (!isValid) throw new BadRequestException('Invalid OTP');

    const user = await this.findByIdentifier({ email });
    if (!user) throw new BadRequestException('Cannot verify user');

    const hasVerifySig = await this.otpService.hasAccountVerificationSig(user);
    if (!hasVerifySig) throw new ForbiddenException('No verification signature found');

    user.emailVerifiedAt = new Date();

    return this.performPostVerificationUpdate(user);
  }

  async resendVerificationOtp({ email }: ResendVerifyOtpDto) {
    const user = await this.findByIdentifier({ email });
    if (!user) throw new BadRequestException('Cannot verify user');

    const hasVerifySig = await this.otpService.hasAccountVerificationSig(user);
    if (!hasVerifySig) throw new ForbiddenException('No verification signature found');

    await this.otpService.sendOtp(email, UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING);
  }

  async performPostVerificationUpdate(user: User, db: DBOrTrx = this.db) {
    return this.updateUser(
      user.id,
      {
        accountStatus: AccountStatus.ACTIVE,
        emailVerifiedAt: user.emailVerifiedAt || new Date(),
        referralCode: user.referralCode || generator.randomCode(6, CodeType.ALPHANUMERIC).toLowerCase(),
        lastLoginAt: new Date(),
      },
      db,
    );
  }

  findByIdentifier(idfy: Identifier, options?: { with?: WithOption<UserRelations> }): Promise<User | undefined> {
    const cacheKey = this.getCacheKey({ ...idfy, ...options?.with });

    const hasValue = Object.values(idfy).some((v) => v !== undefined);

    if (!hasValue) {
      this.logger.warn(`No identifier provided to ${this.findByIdentifier.name}`);
      return Promise.resolve(undefined);
    }

    const promise = this.db.query.user.findFirst({
      where: {
        OR: [
          idfy.id ? { id: idfy.id } : undefined,
          idfy.email ? { email: idfy.email } : undefined,
          idfy.referralCode ? { referralCode: idfy.referralCode } : undefined,
        ].filter(Boolean) as Array<Record<string, unknown>>,
      },
      with: options?.with,
    });

    return this.cacheService.wrap(cacheKey, promise);
  }

  async findOne(options: Parameters<typeof this.db.query.user.findFirst>[0]): Promise<User | undefined> {
    return this.db.query.user.findFirst(options);
  }

  private async updateUser(id: User['id'], data: Partial<User>, db: DBOrTrx = this.db): Promise<User> {
    const [user] = await db.update(schema.user).set(data).where(dorm.eq(schema.user.id, id)).returning();

    // TODO: update this to invalidate all cache keys that contains either id or email
    await this.cacheService.mdelete([this.getCacheKey({ id }), this.getCacheKey({ email: user.email })]);

    return user;
  }

  findManyByIds(ids: Array<User['id']>): Promise<User[]> {
    return this.db.query.user.findMany({ where: { id: { in: ids } } });
  }

  async forgotPassword({ email: identifier }: ForgotPasswordDto) {
    const operation = this.forgotPassword.name;

    const user = await this.findByIdentifier({ email: identifier });
    if (!user) return this.eventService.emit(new UserNotFoundEvent({ identifier, operation }));

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      this.eventService.emit(new UserNotActiveEvent({ identifier, operation }));
      throw new BadRequestException('User account is not active; contact support');
    }

    return this.otpService.sendOtp(identifier, UnSecuredOtpEvent.FORGOT_PASSWORD);
  }

  async resendForgotPasswordOtp(dto: ForgotPasswordDto) {
    return this.forgotPassword(dto);
  }

  async verifyForgotPassword({ email, code }: VerifyUserDto) {
    const operation = this.verifyForgotPassword.name;

    const isValid = await this.otpService.verifyOTP(email, code, UnSecuredOtpEvent.FORGOT_PASSWORD);
    if (!isValid) {
      this.eventService.emit(new InvalidOTPEvent({ identifier: email, code, operation }));
      throw new BadRequestException('Invalid or expired OTP');
    }

    const resetCode = await this.otpService.generateResetOtp(email);

    return { code: resetCode };
  }

  async resetPassword({ email, code, newPassword }: ResetPasswordDto) {
    const operation = this.resetPassword.name;
    const identifier = email;

    const user = await this.findByIdentifier({ email });
    if (!user) return this.eventService.emit(new UserNotFoundEvent({ identifier, operation }));

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      this.eventService.emit(new UserNotActiveEvent({ identifier, operation }));
      throw new BadRequestException('User account is not active; contact support');
    }

    const isValid = await this.otpService.verifyOTP(email, code, UnSecuredOtpEvent.PASSWORD_RESET);
    if (!isValid) {
      this.eventService.emit(new InvalidOTPEvent({ identifier, code, operation }));
      throw new BadRequestException('Invalid or expired OTP');
    }

    if (user.passwordHash && (await encode.verifyHash(newPassword, user.passwordHash))) {
      throw new BadRequestException('New password should be different from the old password');
    }

    await this.updateUser(user.id, { passwordHash: await encode.hash(newPassword) });
  }

  private getCacheKey(data: Partial<StrictOmit<User, keyof UserRelations> & WithOption<UserRelations>>): string {
    const prefix = 'user';
    return getDeterministicCacheKey(prefix, data);
  }
}

type User = UserSchema.Full;
type InsertUser = UserSchema.Insert;
type UserRelations = UserSchema.Relation;
type Identifier = Partial<Pick<User, 'id' | 'email' | 'referralCode'>>;
