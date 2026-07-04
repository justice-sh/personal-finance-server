import { NotificationChannel } from './notification-channel';
import { NotificationEvent } from './notification-event';

// TODO: When work on user preference implementation, ensure that we mainttain a way to communicate with the user for critical comms
export type UserPreferences = {
  [NotificationChannel.EMAIL]: { enabled: boolean; optedOutEvents: NotificationEvent[] };
  [NotificationChannel.PUSH]: { enabled: boolean; optedOutEvents: NotificationEvent[] };
  [NotificationChannel.SMS]: { enabled: boolean; optedOutEvents: NotificationEvent[] };
};
