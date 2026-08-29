export const EMAIL_LINKS = {
  logoUrl: 'https://res.cloudinary.com/dcnb6a1xc/image/upload/v1787461436/logo_h6fegj.svg',
  supportEmail: 'support@personalfinance.app',
  landingPageUrl: 'https://personalfinance.app',
} as const;

export const EMAIL_COLOR_TOKENS = {
  card: 'oklch(1 0 0)',
  border: 'oklch(0.89 0.02 240)',
  primary: 'oklch(0.354 0.117 242.44)',
  background: 'oklch(0.985 0.004 240)',
  foreground: 'oklch(0.22 0.045 242.4)',
  mutedForeground: 'oklch(0.55 0.025 240)',
  primaryForeground: 'oklch(0.985 0.004 240)',
} as const;

export const EMAIL_TAILWIND_CONFIG = {
  theme: {
    extend: {
      colors: {
        card: EMAIL_COLOR_TOKENS.card,
        border: EMAIL_COLOR_TOKENS.border,
        primary: EMAIL_COLOR_TOKENS.primary,
        background: EMAIL_COLOR_TOKENS.background,
        foreground: EMAIL_COLOR_TOKENS.foreground,
        'muted-foreground': EMAIL_COLOR_TOKENS.mutedForeground,
        'primary-foreground': EMAIL_COLOR_TOKENS.primaryForeground,
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
} as const;
