import {
  WelcomePayload,
  NewDevicePayload,
  OtpRequestPayload,
  ResetPasswordPayload,
  ResetSuccessfulPayload,
  LoginVerificationPayload,
} from './types/event-payload';
import { StrictExclude } from '@/types/utils';
import { APP_BRAND } from './template.constants';
import { EmailRenderer } from './emails/email.renderer';
import { EmailUtil } from './emails/email.util';
import { RenderedContent } from './types/rendered-content';
import { NotificationChannel } from '../dto/notification-channel';
import { ActivityEvent, NotificationEvent } from '../dto/notification-event';

type RenderFunction<T> = (payload: T) => Omit<RenderedContent, 'event'> | Promise<Omit<RenderedContent, 'event'>>;

type UserNotificationEvent = StrictExclude<NotificationEvent, ActivityEvent.INTERNAL_ALERT>;

type RenderFunctionManager = Record<UserNotificationEvent, RenderFunction<any>>;

export const renderFunctionManager: RenderFunctionManager = {
  [NotificationEvent.EMAIL_VERIFICATION_ONBOARDING]: async (payload: OtpRequestPayload) => {
    const expiry = EmailUtil.formatOtpWindow(payload.otpExpiresInSeconds ?? 300);
    const html = await EmailRenderer.render(NotificationEvent.EMAIL_VERIFICATION_ONBOARDING, payload);

    return {
      subject: 'Complete your registration',
      html,
      text: `Confirm your ${APP_BRAND.appName} email with this OTP: ${payload.code}. This OTP expires in ${expiry}. Ignore if this was not requested by you.`,
    };
  },

  [NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE]: async (payload: OtpRequestPayload) => {
    const expiry = EmailUtil.formatOtpWindow(payload.otpExpiresInSeconds ?? 300);
    const html = await EmailRenderer.render(NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE, payload);

    return {
      subject: 'Complete your registration',
      html,
      text: `Confirm your ${APP_BRAND.appName} email with this OTP: ${payload.code}. This OTP expires in ${expiry}. Ignore if this was not requested by you.`,
    };
  },

  [NotificationEvent.PHONE_VERIFICATION_ONBOARDING]: async (payload: OtpRequestPayload) => {
    const expiry = EmailUtil.formatOtpWindow(payload.otpExpiresInSeconds ?? 300);
    const html = await EmailRenderer.render(NotificationEvent.PHONE_VERIFICATION_ONBOARDING, payload);

    return {
      subject: 'Complete your registration',
      html,
      text: `Confirm your ${APP_BRAND.appName} phone number with this OTP: ${payload.code}. This OTP expires in ${expiry}. Ignore if this was not requested by you.`,
    };
  },

  [NotificationEvent.PHONE_VERIFICATION_ACCOUNT_UPDATE]: (payload: OtpRequestPayload) => {
    return {
      subject: 'Complete your registration',
      [NotificationChannel.SMS]: `Confirm your ${APP_BRAND.appName} phone number with this OTP: ${payload.code}. Ignore if this was not requested by you.`,
    };
  },

  [NotificationEvent.APPROVE_WITHDRAWAL]: (payload: OtpRequestPayload) => {
    return {
      subject: 'Complete your withdrawal',
      text: `Complete your withdrawal\n\nThank you for using ${APP_BRAND.appName}! To confirm your withdrawal, please use the One-Time Password (OTP) below:\n\n${payload.code}\n\nIf you did not make this request, you can ignore this email.\n\nFor any assistance or inquiries, our support team is available at support@personalfinance.app\n\nTeam\n${APP_BRAND.appName}`,
    };
  },

  [NotificationEvent.LOGIN_VERIFICATION]: async (payload: LoginVerificationPayload) => {
    const html = await EmailRenderer.render(NotificationEvent.LOGIN_VERIFICATION, payload);

    return {
      subject: 'Login verification',
      html,
      text: `Hi ${payload.firstName}, \n\nA login attempt has been made on your ${APP_BRAND.appName} account. The one-time password for this request, valid for 5 minutes, is: ${payload.code}`,
    };
  },

  [NotificationEvent.NEW_DEVICE]: async (payload: NewDevicePayload) => {
    const html = await EmailRenderer.render(NotificationEvent.NEW_DEVICE, payload);

    return {
      subject: 'New Device or IP Login Detected on Your Account',
      html,
      text: ` We detected a login to your account ${payload.email} from a new device or IP address. If this was not you, please change your password or temporarily disable your account immediately.`,
      [NotificationChannel.PUSH]: {
        subject: 'Is That You? 👀',
        body: 'New device login detected. Not you? Tap to secure your account now.',
      },
    };
  },

  // This notification is never sent to user.
  [NotificationEvent.PASSWORD_RESET]: async (payload: ResetPasswordPayload) => {
    const expiry = EmailUtil.formatOtpWindow(payload.otpExpiresInSeconds ?? 300);
    const html = await EmailRenderer.render(NotificationEvent.PASSWORD_RESET, payload);
    const recipient = payload.firstName || 'there';

    return {
      subject: 'Reset your password',
      html,
      text: `Hi ${recipient},\n\nA request to reset your password has been made on your ${APP_BRAND.appName} account. The one-time password for this request, valid for ${expiry}, is: ${payload.code}`,
    };
  },

  [NotificationEvent.FORGOT_PASSWORD]: async (payload: ResetPasswordPayload) => {
    const expiry = EmailUtil.formatOtpWindow(payload.otpExpiresInSeconds ?? 300);
    const html = await EmailRenderer.render(NotificationEvent.FORGOT_PASSWORD, payload);
    const recipient = payload.firstName || 'there';

    return {
      subject: 'Reset your password',
      html,
      text: `Hi ${recipient},\n\nA request to reset your password has been made on your ${APP_BRAND.appName} account. The one-time password for this request, valid for ${expiry}, is: ${payload.code}`,
    };
  },

  [NotificationEvent.PASSWORD_RESET_SUCCESSFUL]: async (payload: ResetSuccessfulPayload) => {
    const recipient = payload.firstName || 'there';
    const html = await EmailRenderer.render(NotificationEvent.PASSWORD_RESET_SUCCESSFUL, payload);

    return {
      subject: 'Reset successful',
      html,
      text: `Hi ${recipient},\n\nYour ${APP_BRAND.appName} password has been changed.`,
    };
  },

  [NotificationEvent.WELCOME]: async (payload: WelcomePayload) => {
    const recipient = payload.firstName || 'there';
    const html = await EmailRenderer.render(NotificationEvent.WELCOME, payload);

    return {
      subject: `Welcome to ${APP_BRAND.appName}! 🎉`,
      html,
      text: `Hi ${recipient},\n\nWelcome to ${APP_BRAND.appName}! 🎉\n\nWe're excited to have you on board.`,
      [NotificationChannel.PUSH]: `Welcome to ${APP_BRAND.appName}! We're thrilled to have you with us. Let's achieve great things together!`,
    };
  },
};
