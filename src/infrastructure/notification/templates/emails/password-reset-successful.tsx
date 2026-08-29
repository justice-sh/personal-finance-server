import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface PasswordResetSuccessfulEmailProps {
  firstName?: string;
}

export const PasswordResetSuccessfulEmail = ({ firstName }: PasswordResetSuccessfulEmailProps) => {
  const recipient = firstName || 'there';

  return (
    <Html>
      <Head />
      <Preview>Your Personal Finance password was changed successfully.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">Hi {recipient},</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                Your {APP_BRAND.appName} password has been changed successfully.
              </Text>
              <Text className="text-[16px] leading-6 text-foreground">
                If this was not done by you, reset your password immediately and contact support.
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

PasswordResetSuccessfulEmail.PreviewProps = {
  firstName: 'Amaka',
};

export default PasswordResetSuccessfulEmail;
