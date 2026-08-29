import React from 'react';
import { MetadataValue } from '@/types/utils';
import { AlertType } from '@infra/notification/dto/alert-type';
import { SeverityLevel } from '@infra/notification/dto/severity-level';
import { EmailFooter, EmailHeader } from './email.layout';
import { EMAIL_TAILWIND_CONFIG } from './email.constants';
import { Body, Container, Head, Html, Preview, Section, Tailwind, Text } from 'react-email';

export interface InternalAlertEmailProps {
  type: AlertType;
  message: string;
  severity: SeverityLevel;
  metadata?: Record<string, MetadataValue>;
}

const severityColorMap: Record<SeverityLevel, string> = {
  [SeverityLevel.INFO]: '#0D4B75',
  [SeverityLevel.WARNING]: '#C27803',
  [SeverityLevel.CRITICAL]: '#B42318',
};

const formatMetadataValue = (value: MetadataValue): string => {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  return String(value);
};

export const InternalAlertEmail = ({ severity, type, message, metadata }: InternalAlertEmailProps) => {
  const preview = `[${severity}] ${type} alert`;
  const severityColor = severityColorMap[severity];
  const metadataRows = Object.entries(metadata || {});

  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Tailwind config={EMAIL_TAILWIND_CONFIG}>
        <Body className="m-0 bg-background font-sans">
          <Container className="mx-auto mb-16 bg-card px-0 pb-12 pt-5">
            <Section className="px-12">
              <EmailHeader />

              <Text className="m-0 text-[12px] font-semibold uppercase tracking-[0.08em]" style={{ color: severityColor }}>
                {severity} alert
              </Text>
              <Text className="mt-2 text-[18px] font-semibold leading-7 text-foreground">{type}</Text>
              <Text className="text-[16px] leading-6 text-foreground">{message}</Text>

              {metadataRows.length ? (
                <Section className="mt-5 rounded-md border border-border bg-background p-4">
                  <Text className="m-0 text-[14px] font-semibold leading-6 text-foreground">Metadata</Text>
                  {metadataRows.map(([key, value]) => (
                    <Text key={key} className="m-0 text-[13px] leading-6 text-muted-foreground">
                      <strong>{key}:</strong> {formatMetadataValue(value)}
                    </Text>
                  ))}
                </Section>
              ) : null}

              <EmailFooter />
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

InternalAlertEmail.PreviewProps = {
  type: AlertType.USER_NOTIFICATION_FAILURE,
  severity: SeverityLevel.WARNING,
  message: 'Failed to send user notification for event WELCOME.',
  metadata: {
    event: 'WELCOME',
    attempts: 3,
    retriable: true,
  },
};

export default InternalAlertEmail;
