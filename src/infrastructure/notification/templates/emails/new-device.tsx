import React from 'react';
import { EmailFooter, EmailHeader } from './email.layout';
import { APP_BRAND } from '../template.constants';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface NewDeviceEmailProps {
  datetime: string;
  device: string;
  ip: string;
  location: string;
  email: string;
}

export const NewDeviceEmail = ({ datetime, device, ip, location, email }: NewDeviceEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>New device or IP login detected on your Personal Finance account.</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="text-[16px] leading-6 text-foreground">
                We detected a login to your account {email} from a new device or IP address.
              </Text>
              <Text className="text-[16px] leading-6 text-foreground">
                If this was not you, reset your password immediately.
              </Text>

              <Section className="rounded-md border border-border bg-background p-4">
                <Text className="m-0 text-[14px] leading-6 text-foreground">
                  <strong>Time:</strong> {datetime}
                </Text>
                <Text className="m-0 text-[14px] leading-6 text-foreground">
                  <strong>Device:</strong> {device}
                </Text>
                <Text className="m-0 text-[14px] leading-6 text-foreground">
                  <strong>IP:</strong> {ip}
                </Text>
                <Text className="m-0 text-[14px] leading-6 text-foreground">
                  <strong>Location:</strong> {location}
                </Text>
              </Section>

              <Text className="text-[16px] leading-6 text-foreground">- Team {APP_BRAND.appName}</Text>
              <EmailFooter />
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

NewDeviceEmail.PreviewProps = {
  datetime: '2026-08-29T10:40:00Z',
  device: 'Chrome on Windows',
  ip: '102.89.1.23',
  location: 'Lagos, NG',
  email: 'amaka@example.com',
} as NewDeviceEmailProps;

export default NewDeviceEmail;
