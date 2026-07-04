import { User } from '@infra/database';
import { NotificationChannel } from './notification-channel';
import { TemplatePayload } from '../templates/types/template-payload';

export type NotificationUser = Pick<User.Select, 'id' | 'email' | 'phoneNumber'>;

export type UserNotificationRequest = {
  /**
   * Template Payload
   */
  data: TemplatePayload;

  /**
   * Has highest priority over users/userIds
   */
  recipient?: string | string[];

  /**
   * Has highest priority over userIds
   */
  users?: NotificationUser[];

  /**
   * Has lowest priority
   */
  userIds?: NotificationUser['id'][];

  /**
   * If provided, these channels explicitly override the channel presets and user preferences.
   */
  channels?: NotificationChannel[];
};
