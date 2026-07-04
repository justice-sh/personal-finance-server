import { createGoogleOAuthClient } from './clients/google';
import { OAuthProvider } from '@infra/database/schemas/oauth-account.schema';

export function getOAuthClient(provider: OAuthProvider) {
  switch (provider) {
    case OAuthProvider.GOOGLE:
      return createGoogleOAuthClient();
    default:
      throw new Error(`Invalid provider: ${provider satisfies never}`);
  }
}
