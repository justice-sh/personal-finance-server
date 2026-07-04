import z from 'zod';
import { createZodDto } from 'nestjs-zod';
import { zod } from '@/common/schemas/zod';

export class CreateUserDto extends createZodDto(
  z.object({
    email: z.email().transform((val) => val.toLowerCase().trim()),
    password: zod.password(),
    referralCode: z
      .string()
      .nullish()
      .transform((val) => (val ? val.toLowerCase().trim() : val)),
  }),
) {}

export class VerifyUserDto extends createZodDto(
  z.object({
    email: z.email().transform((val) => val.toLowerCase().trim()),
    code: zod.otp(),
  }),
) {}

export class ResendVerifyOtpDto extends createZodDto(
  z.object({
    email: z.email().transform((val) => val.toLowerCase().trim()),
  }),
) {}

export class ForgotPasswordDto extends createZodDto(
  z.object({
    email: z.email().transform((val) => val.toLowerCase().trim()),
  }),
) {}

export class ResetPasswordDto extends createZodDto(
  z.object({
    email: z.email().transform((val) => val.toLowerCase().trim()),
    code: zod.otp(),
    newPassword: zod.password(),
  }),
) {}
