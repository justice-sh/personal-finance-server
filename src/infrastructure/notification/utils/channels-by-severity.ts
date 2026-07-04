import { SeverityLevel } from '../dto/severity-level';
import { NotificationChannel } from '../dto/notification-channel';

export const getChannelsBySeverity = (severity: SeverityLevel): NotificationChannel[] => {
  switch (severity) {
    case SeverityLevel.INFO:
      return [NotificationChannel.SLACK];

    case SeverityLevel.WARNING:
      return [NotificationChannel.SLACK];

    case SeverityLevel.CRITICAL:
      return [NotificationChannel.SLACK, NotificationChannel.EMAIL, NotificationChannel.SMS];

    default:
      throw new Error(`Unknown severity level: ${severity satisfies never}`);
  }
};
