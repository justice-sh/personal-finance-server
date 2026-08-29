import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { EmailUtil } from './email.util';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface OnboardingOtpEmailProps {
  code: string;
  otpExpiresInSeconds?: number;
}

export const EmailVerificationOnboardingEmail = ({ code, otpExpiresInSeconds = 300 }: OnboardingOtpEmailProps) => {
  const expiry = EmailUtil.formatOtpWindow(otpExpiresInSeconds);

  return (
    <Html>
      <Head />
      <Preview>Confirm your email to complete your {APP_BRAND.appName} registration.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">Hi there,</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                Use this one-time password (OTP) to confirm your email and complete your registration.
              </Text>
              <Text className="text-center text-[26px] font-bold tracking-[6px] text-primary">{code}</Text>
              <Text className="text-[16px] leading-6 text-foreground">This OTP expires in {expiry}.</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                If you did not request this, you can safely ignore this email.
              </Text>

              <Text className="text-[16px] leading-6 text-foreground">- Team {APP_BRAND.appName}</Text>
              <EmailFooter />
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

EmailVerificationOnboardingEmail.PreviewProps = {
  code: '127541',
  otpExpiresInSeconds: 300,
} as OnboardingOtpEmailProps;

export default EmailVerificationOnboardingEmail;
