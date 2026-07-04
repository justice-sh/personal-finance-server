import {
  Logger,
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '@/modules/auth/auth.service';
import { UserService } from '@/modules/user/user.service';
import { AuthUser, RequestWithAuth } from '@/types/guards';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  private readonly logger = new Logger(AuthorizationGuard.name);

  constructor(
    private authService: AuthService,
    private usersService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest() as RequestWithAuth;

    const token = this.authService.retrieveToken(request, 'access');
    if (!token) this.throw('No token provided in request');

    const payload = await this.authService.verifyToken(token).catch((error) => {
      const e = error as Error;
      this.throw(`Token verification failed: ${e.message}`, 401);
    });

    const user = await this.usersService.findByIdentifier({ id: payload.sub });
    if (!user) this.throw('User not found for id ' + payload.sub);

    const auth: AuthUser = { user: { ...user } };

    request.auth = auth;
    return true;
  }

  private throw(message: string, code: 403 | 401 = 403): never {
    this.logger.error(message);

    const Exception = code === 403 ? ForbiddenException : UnauthorizedException;

    throw new Exception('Invalid token');
  }
}
