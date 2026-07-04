import { Reflector } from '@nestjs/core';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { RequestWithAuth } from '@/types/guards';
import { ONLY_ROLES_KEY, ROLES_KEY } from '@/common/decorators/roles/roles.decorator';
import { UserRole } from '@infra/database/enums/user.enum';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const onlyRoles = this.reflector.getAllAndOverride<User['roles'] | undefined>(ONLY_ROLES_KEY, [
      context.getHandler(), // Check the method handler
      context.getClass(), // Check the controller class
    ]);

    const cascadingRoles = this.reflector.getAllAndMerge<User['roles']>(ROLES_KEY, [
      context.getHandler(), // Check the method handler
      context.getClass(), // Check the controller class
    ]);

    const requiredRoles = onlyRoles?.length ? onlyRoles : cascadingRoles;

    const request = context.switchToHttp().getRequest() as Request;

    // If no roles are defined on the route (i.e., it's public/open), grant access.
    if (!requiredRoles) return true;

    const { auth } = context.switchToHttp().getRequest() as RequestWithAuth;

    // 3. Perform authorization check
    const hasRole = requiredRoles.some((role) => auth.user.roles.includes(role));

    if (hasRole) return true;

    const userRolesToShow = requiredRoles.filter((role) => role !== UserRole.USER).join(', ');

    // TODO: Consider having this in a global exception filter to avoid repetition or a utility function
    if (!userRolesToShow) throw new NotFoundException(`Cannot ${request.method} ${request.url}`);

    throw new ForbiddenException(`Insufficient permissions to access this resource. Required roles: ${userRolesToShow}`);
  }
}

type User = UserSchema.Full;
