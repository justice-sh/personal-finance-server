import { pgEnum } from 'drizzle-orm/pg-core';

export enum UserRole {
  USER = 'USER',
}

export type Role = UserRole;

export const pgUserRole = pgEnum('user_role', Object.values(UserRole) as [UserRole]);

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export const pgGender = pgEnum('gender', Object.values(Gender) as [Gender]);
