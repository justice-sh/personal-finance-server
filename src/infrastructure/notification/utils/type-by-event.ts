import { StrictExclude } from '@/types/utils';
import { NotificationType } from '../dto/notification-type';
import { ActivityEvent, NotificationEvent } from '../dto/notification-event';

type UserNotificationEvent = StrictExclude<NotificationEvent, ActivityEvent.INTERNAL_ALERT>;

export const getNotificationType = (event: UserNotificationEvent): NotificationType => {
  switch (event) {
    case NotificationEvent.LOGIN_VERIFICATION:
    case NotificationEvent.NEW_DEVICE:
      return NotificationType.LOGIN;

    case NotificationEvent.WELCOME:
      return NotificationType.ONBOARDING;

    case NotificationEvent.EMAIL_VERIFICATION_ONBOARDING:
    case NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE:
    case NotificationEvent.PASSWORD_RESET_SUCCESSFUL:
    case NotificationEvent.APPROVE_WITHDRAWAL:
    case NotificationEvent.PASSWORD_RESET:
    case NotificationEvent.FORGOT_PASSWORD:
      return NotificationType.OTP_2FA_EMAIL;

    case NotificationEvent.PHONE_VERIFICATION_ONBOARDING:
    case NotificationEvent.PHONE_VERIFICATION_ACCOUNT_UPDATE:
      return NotificationType.OTP_2FA_PHONE;

    default:
      throw new Error(`Unknown notification event: ${event satisfies never}`);
  }
};
