import {
  WelcomePayload,
  NewDevicePayload,
  OtpRequestPayload,
  ResetPasswordPayload,
  ResetSuccessfulPayload,
  LoginVerificationPayload,
} from './types/event-payload';
import { StrictExclude } from '@/types/utils';
import { TemplateReader } from './reader.service';
import { RenderedContent } from './types/rendered-content';
import { NotificationChannel } from '../dto/notification-channel';
import { ActivityEvent, NotificationEvent } from '../dto/notification-event';

type RenderFunction<T> = (payload: T, templateReader: TemplateReader) => Promise<Omit<RenderedContent, 'event'>>;

type UserNotificationEvent = StrictExclude<NotificationEvent, ActivityEvent.INTERNAL_ALERT>;

type RenderFunctionManager = Record<UserNotificationEvent, RenderFunction<any>>;

export const renderFunctionManager: RenderFunctionManager = {
  [NotificationEvent.EMAIL_VERIFICATION_ONBOARDING]: async (payload: OtpRequestPayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('confirm-email', payload);
    return {
      subject: 'Complete your registration',
      html,
      text: `Confirm your Result email with this **OTP**: **${payload.code}**. Ignore if this was not requested by you.`,
    };
  },
  [NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE]: async (
    payload: OtpRequestPayload,
    templateReader: TemplateReader,
  ) => {
    const html = await templateReader.compileTemplate('confirm-email', payload);
    return {
      subject: 'Complete your registration',
      html,
      text: `Confirm your Result email with this **OTP**: **${payload.code}**. Ignore if this was not requested by you.`,
    };
  },

  [NotificationEvent.PHONE_VERIFICATION_ONBOARDING]: async (payload: OtpRequestPayload) => {
    return Promise.resolve({
      subject: 'Complete your registration',
      text: `Confirm your Result phone number with this **OTP**: **${payload.code}**. Ignore if this was not requested by you.`,
    });
  },

  [NotificationEvent.PHONE_VERIFICATION_ACCOUNT_UPDATE]: async (payload: OtpRequestPayload) => {
    return Promise.resolve({
      subject: 'Complete your registration',
      [NotificationChannel.SMS]: `Confirm your Result phone number with this **OTP**: **${payload.code}**. Ignore if this was not requested by you.`,
    });
  },

  [NotificationEvent.APPROVE_WITHDRAWAL]: async (payload: OtpRequestPayload) => {
    // const html = await readHtmlEmailTemplate('confirm-email') // FIXME: use template when ready
    return Promise.resolve({
      subject: 'Complete your withdrawal',
      // html: compileTemplate(html, payload),
      text: `Complete your withdrawal\n\nThank you for using Result! To confirm your withdrawal, please use the One-Time Password (OTP) below:\n\n${payload.code}\n\nIf you did not make this request, you can ignore this email.\n\nFor any assistance or inquiries, our support team is available at support@result.com\n\nTeam\nResult`,
    });
  },

  [NotificationEvent.LOGIN_VERIFICATION]: async (payload: LoginVerificationPayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('login-verification', payload);
    return {
      subject: 'Login verification',
      html,
      text: `Hi ${payload.firstName}, \n\nA login attempt has been made on your Result account. The one-time password for this request, valid for 5 minutes, is: ${payload.code}`,
    };
  },

  [NotificationEvent.NEW_DEVICE]: async (payload: NewDevicePayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('new-device', payload);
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
  [NotificationEvent.PASSWORD_RESET]: async (payload: ResetPasswordPayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('reset-password', payload);
    payload.firstName = payload.firstName || 'there';
    return {
      subject: 'Reset your password',
      html,
      text: `Hi ${payload.firstName},\n\nA request to reset your password has been made on your Result account. The one-time password for this request, valid for 5 minutes,
          is: ${payload.code}`,
    };
  },
  [NotificationEvent.FORGOT_PASSWORD]: async (payload: ResetPasswordPayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('reset-password', payload);
    payload.firstName = payload.firstName || 'there';
    return {
      subject: 'Reset your password',
      html,
      text: `Hi ${payload.firstName},\n\nA request to reset your password has been made on your Result account. The one-time password for this request, valid for 5 minutes,
          is: ${payload.code}`,
    };
  },

  [NotificationEvent.PASSWORD_RESET_SUCCESSFUL]: async (payload: ResetSuccessfulPayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('reset-successful', payload);
    payload.firstName = payload.firstName || 'there';
    return {
      subject: 'Reset successful',
      html,
      text: `Hi ${payload.firstName},\n\nYour Result password has been changed.`,
    };
  },

  [NotificationEvent.WELCOME]: async (payload: WelcomePayload, templateReader: TemplateReader) => {
    const html = await templateReader.compileTemplate('welcome-email', payload);
    payload.firstName = payload.firstName || 'there';
    return {
      subject: 'Welcome to Result! 🎉',
      html,
      text: `Hi ${payload.firstName},\n\nWelcome to Result! 🎉\n\n We're excited to have you on board.`,
      [NotificationChannel.PUSH]: `Welcome to Result! We're thrilled to have you with us. Let's achieve great things together!`,
    };
  },
};
