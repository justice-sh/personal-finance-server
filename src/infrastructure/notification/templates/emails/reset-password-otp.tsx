import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { EmailUtil } from './email.util';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface ResetPasswordOtpEmailProps {
  code: string;
  firstName?: string;
  otpExpiresInSeconds?: number;
}

export const ResetPasswordOtpEmail = ({ code, firstName, otpExpiresInSeconds = 300 }: ResetPasswordOtpEmailProps) => {
  const expiry = EmailUtil.formatOtpWindow(otpExpiresInSeconds);
  const recipient = firstName || 'there';

  return (
    <Html>
      <Head />
      <Preview>Use this OTP to reset your {APP_BRAND.appName} password.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">Hi {recipient},</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                A request to reset your {APP_BRAND.appName} password has been made.
              </Text>
              <Text className="text-center text-[26px] font-bold tracking-[6px] text-primary">{code}</Text>
              <Text className="text-[16px] leading-6 text-foreground">This OTP expires in {expiry}.</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                If you did not initiate this request, you can ignore this email.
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

ResetPasswordOtpEmail.PreviewProps = {
  code: '127541',
  firstName: 'Amaka',
  otpExpiresInSeconds: 300,
} as ResetPasswordOtpEmailProps;

export default ResetPasswordOtpEmail;
