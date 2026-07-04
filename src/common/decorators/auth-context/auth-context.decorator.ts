import { SetMetadata } from '@nestjs/common';

export enum AuthContextField {
  SCHOOL = 'SCHOOL',
  TERM = 'TERM',
}

export const AUTH_CONTEXT_KEY = 'auth-context';

/**
 * Decorator to define the required authorization context for accessing a resource.
 * @param args An array of AuthContextField representing the required authorization context fields.
 */

export const AuthContext = (...args: AuthContextField[]) => SetMetadata(AUTH_CONTEXT_KEY, args);
