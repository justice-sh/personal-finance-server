import { SetMetadata } from '@nestjs/common';
import { Role } from '@infra/database/enums/user.enum';

// The key used to store and retrieve role metadata
export const ROLES_KEY = 'roles';

/**
 * Decorator to define the required roles for accessing a resource.
 * - Use this when roles are allowed to cascade. For example, if a controller has @Roles(ADMIN) and a method has @Roles(TEACHER), then both ADMIN and TEACHER can access that method.
 * @param roles An array of Roles representing the roles allowed.
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const ONLY_ROLES_KEY = 'only_roles';

/**
 * Decorator to define the only roles required for accessing a resource.
 * - Use this when roles are not allowed to cascade. For example, if a controller has @Roles(ADMIN) and a method has @OnlyRoles(TEACHER), then only TEACHER role can access that method.
 * - Ensure to use this only in methods where you want to prevent role cascading from the controller level.
 * @param roles An array of Roles representing the only roles required.
 */
export const OnlyRoles = (...roles: Role[]) => SetMetadata(ONLY_ROLES_KEY, roles);
