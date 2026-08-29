import { z } from 'zod';
import { OAuthClient } from '../base';
import { ConfigService } from '@/config/config.service';
import { OAuthProvider } from '@infra/database/schemas/oauth-account.schema';

export function createGoogleOAuthClient() {
  const config = new ConfigService();

  const provider = OAuthProvider.GOOGLE;

  return new OAuthClient({
    provider,
    clientId: config.get((env) => env.OAUTH_GOOGLE_CLIENT_ID),
    clientSecret: config.get((env) => env.OAUTH_GOOGLE_CLIENT_SECRET),
    scopes: ['openid', 'email', 'profile'],
    urls: {
      auth: 'https://accounts.google.com/o/oauth2/v2/auth',
      token: 'https://oauth2.googleapis.com/token',
      user: 'https://openidconnect.googleapis.com/v1/userinfo',
    },
    userInfo: {
      schema: z.object({
        sub: z.string().min(1),
        name: z.string(),
        given_name: z.string().nullable(),
        family_name: z.string().nullable(),
        email: z.email().transform((str) => str.toLowerCase().trim()),
        email_verified: z.boolean().optional().default(false),
      }),
      parser: (user) => ({
        provider,
        id: user.sub,
        name: user.name,
        email: user.email,
        isVerified: Boolean(user.email_verified),
      }),
    },
  });
}
