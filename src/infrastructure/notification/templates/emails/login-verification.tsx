import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface LoginVerificationEmailProps {
  firstName: string;
  code: string;
}

export const LoginVerificationEmail = ({ firstName, code }: LoginVerificationEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>Login verification code for your Personal Finance account.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">Hi {firstName},</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                A login attempt has been made on your {APP_BRAND.appName} account.
              </Text>
              <Text className="text-center text-[26px] font-bold tracking-[6px] text-primary">{code}</Text>
              <Text className="text-[16px] leading-6 text-foreground">This code expires in 5 minutes.</Text>

              <Text className="text-[16px] leading-6 text-foreground">- Team {APP_BRAND.appName}</Text>
              <EmailFooter />
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

LoginVerificationEmail.PreviewProps = {
  firstName: 'Amaka',
  code: '832991',
} as LoginVerificationEmailProps;

export default LoginVerificationEmail;
