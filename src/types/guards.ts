import { Prettify } from './utils';
import { type Request } from 'express';
import { User as UserSchema } from '@infra/database/schemas/user.schema';

/**
 * Authenticated user information stored in request context.
 * - NOTE: most of the time all fields are required. Consider removing the optionality in the future.
 */
export type AuthUser = {
  user: User;
};

export type RequestWithAuth = Request & { auth: AuthUser };

export type JwtPayload = {
  iat?: number;
  exp?: number;
  sub: string; // userId
  roles: User['roles'];

  // TODO: add these later if needed
  // level_group_access?: string; // levelGroupCode
  // level_class_access?: string; // levelClassCounts
  // subject_access?: string; // subjectId
};

type User = UserSchema.Full;
