import { type Request } from 'express';
import { UserService } from './user.service';
import { AuthService } from '../auth/auth.service';
import { Body, Controller, Post, Req, UsePipes } from '@nestjs/common';
import { ZodValidationPipe } from '@/common/pipes/zod-validation/zod-validation.pipe';
import {
  CreateUserDto,
  ForgotPasswordDto,
  ResendVerifyOtpDto,
  ResetPasswordDto,
  VerifyUserDto,
} from './dto/user-request.dto';

@Controller('users')
@UsePipes(new ZodValidationPipe())
export class UserController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    await this.userService.forgotPassword(dto);

    return { message: 'If an account with that email exists, a password reset OTP has been sent.' };
  }

  @Post('verify-forgot-password')
  async verifyForgotPassword(@Body() dto: VerifyUserDto) {
    const data = await this.userService.verifyForgotPassword(dto);

    return { data, message: 'Forgot password OTP verified successfully' };
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.userService.resetPassword(dto);

    return { message: 'User password has been reset successfully' };
  }

  @Post('verify/resend-otp')
  async resendVerificationOtp(@Body() dto: ResendVerifyOtpDto) {
    await this.userService.resendVerificationOtp(dto);

    return { title: 'Verification OTP Sent', message: 'Verification OTP sent successfully' };
  }

  @Post('verify')
  async verifyEmail(@Req() request: Request, @Body() dto: VerifyUserDto) {
    const user = await this.userService.verifyUser(dto);

    const auth = await this.authService.signIn({ user }, request);

    return { message: 'Email verified successfully', data: auth };
  }

  @Post()
  async createUser(@Body() dto: CreateUserDto) {
    await this.userService.createUser(dto);

    return { message: 'Account created successfully' };
  }
}
