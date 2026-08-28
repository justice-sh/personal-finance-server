import { describe, expect, it, vi } from 'vitest';
import { UserService } from './user.service';

describe('UsersService', () => {
  const service = new UserService({} as never, {} as never, {} as never, {} as never);

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delegate resendForgotPasswordOtp to forgotPassword', async () => {
    const dto = { email: 'user@mail.com' };
    const forgotPasswordSpy = vi.spyOn(service, 'forgotPassword').mockResolvedValue(undefined as never);

    await service.resendForgotPasswordOtp(dto);

    expect(forgotPasswordSpy).toHaveBeenCalledTimes(1);
    expect(forgotPasswordSpy).toHaveBeenCalledWith(dto);
  });
});
