import {
  WelcomePayload,
  NewDevicePayload,
  OtpRequestPayload,
  ResetSuccessfulPayload,
  LoginVerificationPayload,
} from './event-payload';
import { ActivityEvent, SecuredOtpEvent, UnSecuredOtpEvent } from '@infra/notification/dto/notification-event';

export type TemplatePayload =
  // # Unsecured OTP Requests
  | ({ event: UnSecuredOtpEvent.PASSWORD_RESET } & OtpRequestPayload)
  | ({ event: UnSecuredOtpEvent.FORGOT_PASSWORD } & OtpRequestPayload)
  | ({ event: UnSecuredOtpEvent.EMAIL_VERIFICATION_ONBOARDING } & OtpRequestPayload)
  | ({ event: UnSecuredOtpEvent.PHONE_VERIFICATION_ONBOARDING } & OtpRequestPayload)
  // # Secured OTP Requests
  | ({ event: SecuredOtpEvent.APPROVE_WITHDRAWAL } & OtpRequestPayload)
  | ({ event: SecuredOtpEvent.PHONE_VERIFICATION_ACCOUNT_UPDATE } & OtpRequestPayload)
  | ({ event: SecuredOtpEvent.EMAIL_VERIFICATION_ACCOUNT_UPDATE } & OtpRequestPayload)
  // # User Actions
  | ({ event: ActivityEvent.NEW_DEVICE } & NewDevicePayload)
  | ({ event: ActivityEvent.LOGIN_VERIFICATION } & LoginVerificationPayload)
  | ({ event: ActivityEvent.PASSWORD_RESET_SUCCESSFUL } & ResetSuccessfulPayload)
  // # Welcome
  | ({ event: ActivityEvent.WELCOME } & WelcomePayload);
