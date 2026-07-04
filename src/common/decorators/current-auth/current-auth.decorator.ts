import { RequestWithAuth } from '@/types/guards';
import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

/**
 * Decorator to extract the current authenticated user's auth context from the request.
 */
export const CurrentAuth = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request: RequestWithAuth = ctx.switchToHttp().getRequest();

  if (!request.auth) {
    throw new UnauthorizedException('User not found in request');
  }

  return request.auth;
});
