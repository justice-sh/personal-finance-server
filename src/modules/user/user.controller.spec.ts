import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { AuthService } from '../auth/auth.service';
import { UserService } from './user.service';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('UsersController', () => {
  let controller: UserController;
  const userService = {
    forgotPassword: vi.fn(),
    resendForgotPasswordOtp: vi.fn(),
  } as unknown as UserService;
  const authService = {} as AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: AuthService, useValue: authService },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should resend forgot password OTP and return success payload', async () => {
    const dto = { email: 'user@mail.com' };

    const result = await controller.resendForgotPasswordOtp(dto);

    expect(userService.resendForgotPasswordOtp).toHaveBeenCalledTimes(1);
    expect(userService.resendForgotPasswordOtp).toHaveBeenCalledWith(dto);
    expect(result).toEqual({
      title: 'Password Reset OTP Resent',
      message: 'If an account with that email exists, a password reset OTP has been resent.',
    });
  });
});
