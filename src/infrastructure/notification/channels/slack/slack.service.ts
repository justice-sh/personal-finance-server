import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@/config/config.service';
import { ChannelAdapter } from '@infra/notification/interface/channel-adapter';
import { NotificationChannel } from '@infra/notification/dto/notification-channel';
import { ChannelContent } from '@infra/notification/templates/types/rendered-content';

@Injectable()
export class SlackService extends ChannelAdapter {
  readonly channel = NotificationChannel.SLACK;
  protected readonly logger = new Logger(SlackService.name);

  constructor(private readonly configService: ConfigService) {
    super();
  }

  protected async doSend(recipients: string[], message: ChannelContent): Promise<void> {
    this.logger.log('Sending Slack message...', { recipients, message });
  }

  validateRecipient(recipient: string): boolean {
    return Boolean(recipient && recipient.startsWith('#'));
  }
}
