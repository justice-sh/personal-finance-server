import { type Request } from 'express';
import { AuthService } from './auth.service';
import { type AuthUser } from '@/types/guards';
import { OAuthService } from './oauth/oauth.service';
import { AuthorizationGuard } from '@/common/guards/auth/auth.guard';
import { LoginUserRequestDto, UpdateSessionRequestDto } from './dto/request.dto';
import { ZodValidationPipe } from '@/common/pipes/zod-validation/zod-validation.pipe';
import { CurrentAuth } from '@/common/decorators/current-auth/current-auth.decorator';
import { Req, Get, Body, Post, HttpCode, UsePipes, UseGuards, Controller, HttpStatus } from '@nestjs/common';

@Controller('auth')
@UsePipes(new ZodValidationPipe())
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oAuthService: OAuthService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Post('session/update')
  @UseGuards(AuthorizationGuard)
  async updateSession(@CurrentAuth() auth: AuthUser, @Body() dto: UpdateSessionRequestDto, @Req() request: Request) {
    const result = await this.authService.updateSession(auth, dto, request);
    return { message: 'Session updated successfully', data: result };
  }

  @HttpCode(HttpStatus.OK)
  @Get('oauth/:provider')
  async getOAuthUrl(@Req() req: Request) {
    const url = this.oAuthService.getAuthUrl(req);
    return { url };
  }

  @HttpCode(HttpStatus.OK)
  @Get('callback/:provider')
  async providerCallback(@Req() req: Request<{ provider: string }>) {
    // TODO: accept slug to identify school context
    throw new Error('Method not implemented.');
    // const user = await this.oAuthService.linkUser(req);

    // if (!user.emailVerifiedAt) {
    //   return { message: 'Please verify your email to continue.' };
    // }

    // const auth = this.authService.signIn(user, req);

    // return { message: `Login successful`, data: auth };
  }

  @HttpCode(HttpStatus.OK)
  @Post('me')
  @UseGuards(AuthorizationGuard)
  async me(@CurrentAuth() auth: AuthUser) {
    const data = {
      email: auth.user.email,
      roles: auth.user.roles,
      emailVerifiedAt: auth.user.emailVerifiedAt,
    };

    return { message: 'Auth me successful', data };
  }

  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Req() request: Request) {
    const token = await this.authService.refreshToken(request);
    return { message: 'Auth refresh successful', data: token };
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(@Req() request: Request) {
    this.authService.signOut(request);
    return { message: 'Logout successful' };
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  async login(@Body() dto: LoginUserRequestDto, @Req() request: Request) {
    const auth = await this.authService.login(dto, request);
    return { message: 'Login successful', data: auth };
  }
}
