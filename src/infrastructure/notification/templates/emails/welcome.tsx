import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_LINKS, EMAIL_TAILWIND_CONFIG } from './email.constants';
import { Body, Button, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface WelcomeEmailProps {
  firstName?: string;
}

export const WelcomeEmail = ({ firstName }: WelcomeEmailProps) => {
  const recipient = firstName || 'there';

  return (
    <Html>
      <Head />
      <Preview>Welcome to Personal Finance. Track spending, plan budgets, and grow savings with calm.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">Hi {recipient},</Text>
              <Text className="text-[16px] leading-6 text-foreground">
                Welcome to {APP_BRAND.appName}. We built it to make money management simple and predictable.
              </Text>
              <Text className="text-[16px] leading-6 text-foreground">
                Here is your simple three-step flow:
                <br />• Track transactions and categorize spending.
                <br />• Set budgets and monitor monthly progress.
                <br />• Build savings pots for your goals.
              </Text>

              <Button
                href={EMAIL_LINKS.landingPageUrl}
                className="block w-full rounded-md bg-primary px-3 py-3 text-center text-[16px] font-bold text-primary-foreground no-underline"
              >
                Explore {APP_BRAND.appName}
              </Button>

              <Text className="text-[16px] leading-6 text-foreground">- Team {APP_BRAND.appName}</Text>
              <EmailFooter />
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

WelcomeEmail.PreviewProps = {
  firstName: 'Amaka',
};

export default WelcomeEmail;
