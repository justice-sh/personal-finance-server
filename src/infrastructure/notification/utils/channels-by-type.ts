import { NotificationType } from '../dto/notification-type';
import { NotificationChannel } from '../dto/notification-channel';

export const getChannelsByType = (type: NotificationType): NotificationChannel[] => {
  switch (type) {
    case NotificationType.KYC_STATUS:
    case NotificationType.ONBOARDING:
    case NotificationType.TRANSACTION:
      return [NotificationChannel.EMAIL, NotificationChannel.PUSH];

    case NotificationType.OTP_2FA_PHONE:
      return [NotificationChannel.SMS];

    case NotificationType.LOGIN:
    case NotificationType.OTP_2FA_EMAIL:
      return [NotificationChannel.EMAIL];

    default: {
      (type) satisfies never; // Ensure all cases are handled
      return [];
    }
  }
};
