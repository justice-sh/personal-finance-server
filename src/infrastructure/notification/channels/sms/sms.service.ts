import { Injectable, Logger } from '@nestjs/common';
import { ChannelAdapter } from '@infra/notification/interface/channel-adapter';
import { NotificationChannel } from '@infra/notification/dto/notification-channel';
import { ChannelContent } from '@infra/notification/templates/types/rendered-content';

@Injectable()
export class SmsService extends ChannelAdapter {
  readonly channel = NotificationChannel.SMS;
  protected readonly logger = new Logger(SmsService.name);

  constructor() {
    super();
  }

  protected async doSend(recipients: string[], payload: ChannelContent): Promise<void> {
    this.logger.log('Sending SMS...', { recipients, payload });
  }

  validateRecipient(recipient: string): boolean {
    return /^\+?[1-9]\d{1,14}$/.test(recipient); // E.164 format validation
  }
}
