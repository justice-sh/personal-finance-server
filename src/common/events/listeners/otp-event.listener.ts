import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InvalidOTPEvent } from '../contracts/otp-events';
import { AlertType } from '@infra/notification/dto/alert-type';
import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { NotificationService } from '@infra/notification/notification.service';

@Injectable()
export class OtpEventListener {
  constructor(private readonly notificationService: NotificationService) {}

  @OnEvent(InvalidOTPEvent.EventName)
  async handleInvalidOTPEvent(event: InvalidOTPEvent) {
    await this.notificationService.notifyInternal({
      message: `Expired or invalid OTP for identifier: ${event.data.identifier} during operation: ${event.data.operation}`,
      severity: SeverityLevel.INFO,
      type: AlertType.UNAUTHORIZED_ACCESS_ATTEMPT,
      metadata: { ...event.data, eventName: InvalidOTPEvent.EventName },
    });
  }
}
