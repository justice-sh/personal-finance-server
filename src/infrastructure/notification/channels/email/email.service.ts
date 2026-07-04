import { Injectable, Logger } from '@nestjs/common';
import { EmailAdapterManager } from './adapter.manager';
import { ChannelAdapter } from '@infra/notification/interface/channel-adapter';
import { NotificationChannel } from '@infra/notification/dto/notification-channel';
import { RenderedContent } from '@infra/notification/templates/types/rendered-content';

@Injectable()
export class EmailService extends ChannelAdapter {
  readonly channel = NotificationChannel.EMAIL;
  protected readonly logger = new Logger(EmailService.name);

  constructor(private readonly adapterManager: EmailAdapterManager) {
    super();
  }

  protected async doSend(to: string[], payload: RenderedContent): Promise<void> {
    const adapter = this.adapterManager.getAdapter();

    await adapter.send({ to, ...payload });
  }

  validateRecipient(recipient: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient);
  }
}
