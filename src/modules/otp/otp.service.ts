import { Injectable, Logger } from '@nestjs/common';
import { BadRequestError } from '@/common/exceptions';
import { ConfigService } from '@/config/config.service';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { CacheService } from '@/infrastructure/cache/cache.service';
import { NotificationService } from '@/infrastructure/notification/notification.service';
import { SecuredOtpEvent, UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  constructor(
    private readonly cacheSvc: CacheService,
    private readonly configSvc: ConfigService,
    private readonly notificationSvc: NotificationService,
  ) {}

  private generateOtp() {
    return Math.floor(100000 + Math.random() * 900000)
      .toString()
      .toLowerCase();
  }

  // private generateOtp(length: number = 6): string {
  //   let otp = ''
  //   for (let i = 0; i < length; i++) {
  //     otp += crypto.randomInt(0, 10).toString()
  //   }
  //   return otp
  // }

  async generateResetOtp(contact: string): Promise<string> {
    const otp = this.generateOtp();
    const ttl = this.configSvc.get((env) => env.OTP_TTL_IN_SECONDS);
    const cacheKey = `otp:${contact}:${UnSecuredOtpEvent.PASSWORD_RESET}`;

    await this.cacheSvc.set(cacheKey, otp, ttl);

    return otp;
  }

  async sendOtp(recipient: string, event: UnSecuredOtpEvent): Promise<void> {
    const code = this.generateOtp();
    const ttl = this.configSvc.get((env) => env.OTP_TTL_IN_SECONDS);
    const cacheKey = `otp:${recipient}:${event}`;

    await this.cacheSvc.set(cacheKey, code, ttl);
    await this.notificationSvc.notifyUser({ recipient, data: { event, code } });
  }

  async verifyOTP(recipient: string, otp: string, event: UnSecuredOtpEvent): Promise<boolean> {
    const cacheKey = `otp:${recipient}:${event}`;
    const storedOtp = await this.cacheSvc.get<string>(cacheKey);

    if (!storedOtp) throw new BadRequestError('Invalid or expired OTP');

    const isValid = storedOtp.toString() === otp.toString().toLowerCase();
    if (isValid) await this.cacheSvc.delete(cacheKey);

    return isValid;
  }

  async sendAuthOtp(user: User, event: SecuredOtpEvent, ttlInSeconds?: number): Promise<void> {
    const code = this.generateOtp();
    const contact = this.retrieveContact(user, event);
    const cacheKey = `otp:event_${event}:user_id_${user.id}:contact_${contact}`;
    const ttl = ttlInSeconds || this.configSvc.get((env) => env.OTP_TTL_IN_SECONDS);

    await this.cacheSvc.set(cacheKey, code, ttl);
    await this.notificationSvc.notifyUser({ users: [user], data: { event, code } });
  }

  async verifyAuthOtp(user: User, event: SecuredOtpEvent, otp: string): Promise<boolean> {
    const contact = this.retrieveContact(user, event);
    const cacheKey = `otp:event_${event}:user_id_${user.id}:contact_${contact}`;
    const storedOtp = await this.cacheSvc.get<string>(cacheKey);

    if (!storedOtp) throw new BadRequestError('Invalid or expired OTP');

    const isValid = storedOtp.toString() === otp.toString().toLowerCase();
    if (isValid) await this.cacheSvc.delete(cacheKey);

    return isValid;
  }

  /**
   * Saves an account verification OTP for the given user that is used to internally verify that the user input their email/password before attempting to verify their email, as a security measure to prevent unauthorized email verification attempts.
   * - The frontend client is not aware of this OTP.
   * - It is generated only when a user logs in and their account is in PENDING status.
   * - It is different from the OTP sent to the user's email for account verification.
   * @param user
   */
  async saveAccountVerificationSig(user: User): Promise<void> {
    const code = this.generateOtp();
    const cacheKey = `otp:account_verification:user_id_${user.id}`;
    const ttl = this.configSvc.get((env) => env.OTP_TTL_IN_SECONDS * 2); // Account verification OTPs are valid for a longer period

    await this.cacheSvc.set(cacheKey, code, ttl);
  }

  /**
   * Check if there was an account verification OTP generated for the user, which indicates that the user has gone through the login process and is attempting to verify their email. This is used as a security measure to prevent unauthorized email verification attempts.
   * @param user
   * @returns
   */
  async hasAccountVerificationSig(user: User): Promise<boolean> {
    const cacheKey = `otp:account_verification:user_id_${user.id}`;
    const storedCode = await this.cacheSvc.get<string>(cacheKey);

    if (storedCode) return true;

    this.logger.warn(`No account verification OTP found for user ID ${user.id}`);
    return false;
  }

  private retrieveContact(user: User, event: SecuredOtpEvent) {
    // This is required for contact mandatory verification like email or phone
    switch (event) {
      case SecuredOtpEvent.PHONE_VERIFICATION_ACCOUNT_UPDATE:
        return user.phoneNumber;
      case SecuredOtpEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE:
        return user.email;
      default:
        return undefined;
    }
  }
}

type User = UserSchema.Full;
