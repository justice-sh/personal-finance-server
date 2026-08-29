import React from 'react';
import { Hr, Img, Link, Text, Section } from 'react-email';
import { APP_BRAND } from '../template.constants';
import { EMAIL_LINKS } from './email.constants';

interface EmailHeaderProps {
  logoUrl?: string;
}

interface EmailFooterProps {
  supportEmail?: string;
}

export const EmailHeader = ({ logoUrl = EMAIL_LINKS.logoUrl }: EmailHeaderProps) => (
  <Section>
    <Img src={logoUrl} width="120" height="32" alt={APP_BRAND.appName} className="mx-auto my-0 max-w-30" />
    <Hr className="my-5 border-border" />
  </Section>
);

export const EmailFooter = ({ supportEmail = EMAIL_LINKS.supportEmail }: EmailFooterProps) => (
  <Section>
    <Hr className="my-5 border-border" />
    <Text className="m-0 text-left text-[12px] leading-4.5 text-muted-foreground">
      {APP_BRAND.appName} · {APP_BRAND.tagline}
      <br />
      Need help?{' '}
      <Link href={`mailto:${supportEmail}`} className="text-primary no-underline">
        {supportEmail}
      </Link>
    </Text>
  </Section>
);
