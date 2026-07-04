import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@/config/config.service';
import { ChannelAdapter } from '@infra/notification/interface/channel-adapter';
import { NotificationChannel } from '@infra/notification/dto/notification-channel';
import { ChannelContent } from '@infra/notification/templates/types/rendered-content';

@Injectable()
export class PushService extends ChannelAdapter {
  readonly channel = NotificationChannel.PUSH;
  protected readonly logger = new Logger(PushService.name);

  constructor(private readonly configService: ConfigService) {
    super();
  }

  protected async doSend(recipients: string[], message: ChannelContent): Promise<void> {
    this.logger.log('Sending PUSH notification...', { recipients, message });
  }

  validateRecipient(recipient: string): boolean {
    // TODO: implement push and update validation logic
    return true;
  }
}
