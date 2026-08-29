import { createElement, type ComponentType } from 'react';
import { render as renderEmailTemplate } from 'react-email';
import { ActivityEvent, NotificationEvent, UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';
import WelcomeEmail, { WelcomeEmailProps } from './welcome';
import NewDeviceEmail, { NewDeviceEmailProps } from './new-device';
import InternalAlertEmail, { InternalAlertEmailProps } from './internal-alert';
import LoginVerificationEmail, { LoginVerificationEmailProps } from './login-verification';
import EmailVerificationOnboardingEmail, { OnboardingOtpEmailProps } from './email-verification-onboarding-otp';
import PhoneVerificationOnboardingEmail from './phone-verification-onboarding-otp';
import PasswordResetSuccessfulEmail, { PasswordResetSuccessfulEmailProps } from './password-reset-successful';
import EmailVerificationAccountUpdateEmail from './email-verification-account-update';
import ResetPasswordOtpEmail, { ResetPasswordOtpEmailProps } from './reset-password-otp';

type EmailEventPayloadMap = {
  [ActivityEvent.WELCOME]: WelcomeEmailProps;
  [ActivityEvent.NEW_DEVICE]: NewDeviceEmailProps;
  [ActivityEvent.INTERNAL_ALERT]: InternalAlertEmailProps;
  [ActivityEvent.LOGIN_VERIFICATION]: LoginVerificationEmailProps;
  [ActivityEvent.PASSWORD_RESET_SUCCESSFUL]: PasswordResetSuccessfulEmailProps;
  [UnSecuredOtpEvent.PASSWORD_RESET]: ResetPasswordOtpEmailProps;
  [UnSecuredOtpEvent.FORGOT_PASSWORD]: ResetPasswordOtpEmailProps;
  [UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING]: OnboardingOtpEmailProps;
  [UnSecuredOtpEvent.PHONE_VERIFICATION_ONBOARDING]: OnboardingOtpEmailProps;
  [NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE]: OnboardingOtpEmailProps;
};

type EmailTemplateMap = {
  [K in keyof EmailEventPayloadMap]: ComponentType<EmailEventPayloadMap[K]>;
};

type EmailEvent = keyof EmailEventPayloadMap;

const emailTemplates: EmailTemplateMap = {
  [ActivityEvent.WELCOME]: WelcomeEmail,
  [ActivityEvent.NEW_DEVICE]: NewDeviceEmail,
  [ActivityEvent.INTERNAL_ALERT]: InternalAlertEmail,
  [ActivityEvent.LOGIN_VERIFICATION]: LoginVerificationEmail,
  [ActivityEvent.PASSWORD_RESET_SUCCESSFUL]: PasswordResetSuccessfulEmail,
  [UnSecuredOtpEvent.PASSWORD_RESET]: ResetPasswordOtpEmail,
  [UnSecuredOtpEvent.FORGOT_PASSWORD]: ResetPasswordOtpEmail,
  [UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING]: EmailVerificationOnboardingEmail,
  [UnSecuredOtpEvent.PHONE_VERIFICATION_ONBOARDING]: PhoneVerificationOnboardingEmail,
  [NotificationEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE]: EmailVerificationAccountUpdateEmail,
};

export const EmailRenderer = {
  render<E extends EmailEvent>(event: E, payload: EmailEventPayloadMap[E]): Promise<string> {
    const template = emailTemplates[event];

    if (!template) {
      throw new Error(`No email template configured for event: ${event}`);
    }

    const element = createElement(template, payload);
    return renderEmailTemplate(element);
  },
};
