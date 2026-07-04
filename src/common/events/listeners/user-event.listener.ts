import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OtpService } from '@/modules/otp/otp.service';
import { UserService } from '@/modules/user/user.service';
import { AlertType } from '@infra/notification/dto/alert-type';
import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';
import { NotificationService } from '@infra/notification/notification.service';
import { UserCreatedEvent, UserNotActiveEvent, UserNotFoundEvent } from '../contracts/user-events';

@Injectable()
export class UserEventListener {
  constructor(
    private readonly otpService: OtpService,
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
  ) {}

  @OnEvent(UserCreatedEvent.EventName)
  async handleUserCreatedEvent(event: UserCreatedEvent) {
    const user = await this.userService.findByIdentifier({ email: event.user.email });
    if (!user) {
      return await this.notificationService.notifyInternal({
        message: `${UserCreatedEvent.name} - User not found: ${event.user.email}`,
        severity: SeverityLevel.INFO,
        type: AlertType.USER_NOTIFICATION_FAILURE,
      });
    }

    if (user.emailVerifiedAt) return;

    await this.otpService.sendOtp(user.email, UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING);
  }

  @OnEvent(UserNotActiveEvent.EventName)
  async handleUserNotActiveEvent(event: UserNotActiveEvent) {
    await this.notificationService.notifyInternal({
      message: `User account not active for identifier: ${event.data.identifier} during operation: ${event.data.operation}`,
      severity: SeverityLevel.INFO,
      type: AlertType.UNAUTHORIZED_ACCESS_ATTEMPT,
      metadata: { ...event.data, eventName: event.eventName },
    });
  }

  @OnEvent(UserNotFoundEvent.EventName)
  async handleUserNotFoundEvent(event: UserNotFoundEvent) {
    await this.notificationService.notifyInternal({
      message: `User not found for identifier: ${event.data.identifier} during operation: ${event.data.operation}`,
      severity: SeverityLevel.INFO,
      type: AlertType.UNAUTHORIZED_ACCESS_ATTEMPT,
      metadata: { ...event.data, eventName: event.eventName },
    });
  }
}
