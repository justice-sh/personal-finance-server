import { type Request } from 'express';
import { type Response } from 'express';
import { AuthService } from './auth.service';
import { type AuthUser } from '@/types/guards';
import { OAuthService } from './oauth/oauth.service';
import { AuthorizationGuard } from '@/common/guards/auth/auth.guard';
import { LoginUserRequestDto, OAuthAuthUrlQueryDto, UpdateSessionRequestDto } from './dto/request.dto';
import { ZodValidationPipe } from '@/common/pipes/zod-validation/zod-validation.pipe';
import { CurrentAuth } from '@/common/decorators/current-auth/current-auth.decorator';
import { Req, Res, Get, Body, Post, Query, HttpCode, UsePipes, UseGuards, Controller, HttpStatus } from '@nestjs/common';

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
  async getOAuthUrl(@Req() req: Request, @Query() query: OAuthAuthUrlQueryDto) {
    const url = await this.oAuthService.getAuthUrl(req, query.referralCode || undefined, query.from || undefined);
    return { url };
  }

  @HttpCode(HttpStatus.OK)
  @Get('oauth/callback/:provider')
  async providerCallback(@Req() req: Request, @Res() res: Response): Promise<void> {
    const redirectUrl = await this.oAuthService.linkUser(req);
    res.redirect(redirectUrl);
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
    await this.authService.signOut(request);
    return { message: 'Logout successful' };
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  async login(@Body() dto: LoginUserRequestDto, @Req() request: Request) {
    const auth = await this.authService.login(dto, request);
    return { message: 'Login successful', data: auth };
  }
}
