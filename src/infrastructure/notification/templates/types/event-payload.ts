export interface OtpRequestPayload {
  code: string;
  otpExpiresInSeconds?: number;
}

export interface LoginVerificationPayload {
  firstName: string;
  code: string;
}

export interface NewDevicePayload {
  datetime: string;
  device: string;
  ip: string;
  location: string;
  email: string;
}

export interface ResetPasswordPayload {
  firstName?: string;
  code: string;
  otpExpiresInSeconds?: number;
}

export interface ResetSuccessfulPayload {
  firstName?: string;
}

export interface WelcomePayload {
  firstName?: string;
}
