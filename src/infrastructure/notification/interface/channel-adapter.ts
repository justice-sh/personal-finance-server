import { Logger } from '@nestjs/common';
import { NotificationChannel } from '../dto/notification-channel';
import { RenderedContent } from '../templates/types/rendered-content';

export abstract class ChannelAdapter {
  readonly channel: NotificationChannel;
  protected abstract readonly logger: Logger;

  protected abstract doSend(recipient: string[], payload: RenderedContent): Promise<void>;

  abstract validateRecipient(recipient: string): boolean;

  public send(recipient: string | string[], payload: RenderedContent): Promise<void> {
    if (typeof recipient === 'string') recipient = [recipient];

    const parsedPayload = this.parsePayload(payload);

    if (!parsedPayload.html && !parsedPayload.text) {
      throw new Error(`No message body found for ${this.channel} channel`);
    }

    recipient = recipient.filter((recipient) => {
      const isValid = this.validateRecipient(recipient);
      if (isValid) return true;
      this.logger.warn(`Invalid recipient: ${recipient} for ${this.channel} channel. Skipping...`);
      return false;
    });

    if (recipient.length === 0) throw new Error(`No valid recipients for channel ${this.channel}`);

    return this.doSend(recipient, parsedPayload);
  }

  protected parsePayload(payload: RenderedContent): RenderedContent {
    const channelContent = payload[this.channel];

    // Use channel-specific content if available
    if (typeof channelContent === 'string') {
      return { ...payload, text: channelContent };
    } else if (typeof channelContent === 'object') {
      return { ...payload, ...channelContent };
    }

    // Fallback to original payload
    return payload;
  }
}
