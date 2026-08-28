import z from 'zod';
import { OAuthProvider } from '@infra/database/schemas/oauth-account.schema';

export type OAuthUser = { id: string; email: string; name: string; isVerified: boolean; provider: OAuthProvider };

export type OAuthURLs = { auth: string; token: string; user: string };

export type OAuthUserInfo<T> = { schema: z.ZodSchema<T>; parser: (data: T) => OAuthUser };

export type OAuthStateContext = { referralCode?: string; from?: string };
