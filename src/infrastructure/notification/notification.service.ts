import { AlertType } from './dto/alert-type';
import { SeverityLevel } from './dto/severity-level';
import { ConfigService } from '@/config/config.service';
import { UserPreferences } from './dto/user-preferences';
import { DataSource } from '@infra/database/data-source';
import { getNotificationType } from './utils/type-by-event';
import { ChannelManager } from './channels/channel.manager';
import { getChannelsByType } from './utils/channels-by-type';
import { NotificationEvent } from './dto/notification-event';
import { flattenObject } from '@/common/utils/flatten-object';
import { TemplateService } from './templates/template.service';
import { EmailRenderer } from './templates/emails/email.renderer';
import { NotificationContact } from './dto/notification-contact';
import { NotificationChannel } from './dto/notification-channel';
import { getChannelsBySeverity } from './utils/channels-by-severity';
import { RenderedContent } from './templates/types/rendered-content';
import { getSlackChannelByType } from './utils/slack-channel-by-type';
import { SystemAlertNotification } from './dto/system-alert-notification';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { NotificationUser, UserNotificationRequest } from './dto/user-notification-request';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly db: DataSource,
    private readonly configService: ConfigService,
    private readonly channelManager: ChannelManager,
    private readonly templateService: TemplateService,
  ) {}

  /**
   * Notify a user based on the provided payload.
   * - IMPORTANT: The payload is type-safe, but you must start by providing the event property.
   * @param payload - The notification request containing event, recipient, and other details.
   */
  async notifyUser(payload: UserNotificationRequest): Promise<void> {
    try {
      // this.validateUserPayload(payload);

      const contacts = await this.getContacts(payload);
      const content = await this.templateService.render(payload.data);

      const type = getNotificationType(payload.data.event);
      this.logger.log(`Sending user notification: ${type} - ${payload.data.event}`);

      const recipientGroup = this.groupRecipientsByChannel(contacts, (contact) =>
        this.getChannels(payload, contact.preferences),
      );
      await this.sendByGroup(recipientGroup, content);
    } catch (error) {
      this.logger.error(`Failed to send user notification. Payload: ${JSON.stringify(payload)}`, error);
      await this.notifyInternal({
        type: AlertType.USER_NOTIFICATION_FAILURE,
        severity: SeverityLevel.INFO,
        message: `Failed to send user notification: ${(error as Error).message}`,
        metadata: flattenObject(payload),
      });
    }
  }

  async notifyInternal(payload: SystemAlertNotification): Promise<void> {
    try {
      this.logger.debug(`Sending internal notification: ${payload.type} - ${payload.severity}`);
      const html = await EmailRenderer.render(NotificationEvent.INTERNAL_ALERT, payload);

      const content: RenderedContent = {
        html,
        event: NotificationEvent.INTERNAL_ALERT,
        subject: `${payload.severity} Alert -> ${payload.type}`,
        text: payload.message,
        severity: payload.severity,
        metadata: payload.metadata,
      };

      const emails = this.configService.get((env) => env.INTERNAL_ALERT_EMAILS);
      const phones = this.configService.get((env) => env.INTERNAL_ALERT_PHONE_NUMBERS);
      const slackChannel = getSlackChannelByType(payload.type);

      const contacts = await this.getContacts({ recipient: [slackChannel, ...emails, ...phones] });
      const channels = getChannelsBySeverity(payload.severity);

      const recipientGroup = this.groupRecipientsByChannel(contacts, () => channels);
      await this.sendByGroup(recipientGroup, content);
    } catch (error) {
      this.logger.error(`Failed to send internal notification: `, error);
    }
  }

  private async sendByGroup(group: Map<NotificationChannel, string[]>, content: RenderedContent) {
    for (const [channel, recipients] of group) {
      try {
        await this.channelManager.get(channel).send(recipients, content);
      } catch (error) {
        const message = (error as unknown as Error).message || 'Unknown error';
        this.logger.error(`Failed to send notification via ${channel}: ${message}`);
      }
    }
  }

  private groupRecipientsByChannel(
    contacts: NotificationContact[],
    getChannels: (contact: NotificationContact) => NotificationChannel[],
  ): Map<NotificationChannel, string[]> {
    const recipientGroup: Map<NotificationChannel, string[]> = new Map();

    for (const contact of contacts) {
      for (const channel of getChannels(contact)) {
        if (!contact[channel]) continue;
        if (!recipientGroup.get(channel)) recipientGroup.set(channel, []); // Ensure group exists
        recipientGroup.get(channel)?.push(contact[channel]); // Add recipient to the right channel group
      }
    }

    return recipientGroup;
  }

  private async getContacts(
    payload: Pick<UserNotificationRequest, 'recipient' | 'users' | 'userIds'>,
  ): Promise<NotificationContact[]> {
    const recipients = typeof payload.recipient === 'string' ? [payload.recipient] : payload.recipient;

    const usersOrRecipients = await (() => {
      if (recipients?.length) return recipients;
      if (payload.users?.length) return payload.users;
      if (payload.userIds?.length) {
        return this.db.query.user.findMany({
          where: { id: { in: payload.userIds } },
          columns: { id: true, email: true, phoneNumber: true },
        });
      }
      throw new Error('You must provide at least one recipient, user or userId');
    })();

    const contacts = usersOrRecipients
      .map((userOrRecipient) => this.convert2Contact(userOrRecipient))
      .filter((c) => c !== undefined);

    if (contacts.length === 0) throw new Error('Could not find user(s) for the provided userId(s)');

    return contacts;
  }

  private getChannels({ channels, data }: UserNotificationRequest, preferences?: UserPreferences) {
    if (channels) return channels; // Override presets and user preferences with explicit channels

    const notificationType = getNotificationType(data.event);
    const channelsPreset = getChannelsByType(notificationType);

    const _channels = new Set<NotificationChannel>(channelsPreset);

    if (!channelsPreset.length) {
      this.logger.warn('No preset channels found, using all channels');
      Object.values(NotificationChannel).forEach((channel) => _channels.add(channel));
    }

    if (preferences) {
      Object.entries(preferences).forEach(([channel, pref]) => {
        if (!pref.enabled || !pref.optedOutEvents.includes(data.event)) _channels.delete(channel as NotificationChannel);
      });
    } else {
      this.logger.log('User preferences not found, using available channels');
    }

    return [..._channels];
  }

  private validateUserPayload(payload: UserNotificationRequest): void {
    let error = '';

    if (!payload.data.event) {
      error = 'Notification event is required';
    } else if (!payload.recipient?.length && !payload.users?.length && !payload.userIds?.length) {
      error = 'You must provide at least one recipient, user or userId';
    }

    if (error) {
      this.logger.error(`Invalid notification payload: ${error}`);
      throw new InternalServerErrorException(`Invalid notification payload: ${error}`);
    }
  }

  private convert2Contact(userOrRecipient: NotificationUser | string | undefined) {
    if (!userOrRecipient) return undefined;

    const contact: NotificationContact = {};

    if (typeof userOrRecipient === 'string') {
      const isValid = (channel: NotificationChannel) => {
        const adapter = this.channelManager.get(channel);
        return adapter.validateRecipient(userOrRecipient) ? userOrRecipient : undefined;
      };

      if (isValid(NotificationChannel.SMS)) contact[NotificationChannel.SMS] = userOrRecipient;
      if (isValid(NotificationChannel.EMAIL)) contact[NotificationChannel.EMAIL] = userOrRecipient;
      if (isValid(NotificationChannel.SLACK)) contact[NotificationChannel.SLACK] = userOrRecipient;
    } else {
      const { id, email, phoneNumber } = userOrRecipient;

      if (email) contact[NotificationChannel.EMAIL] = email;
      if (id) contact[NotificationChannel.PUSH] = id.toString();
      if (phoneNumber) contact[NotificationChannel.SMS] = phoneNumber;
      // contact.preferences = undefined // TODO: implement logic to fetch user preferences
    }

    return Object.keys(contact).length ? contact : undefined;
  }
}
