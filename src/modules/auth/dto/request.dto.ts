import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { zod } from '@/common/schemas/zod';

export class LoginUserRequestDto extends createZodDto(
  z.object({ email: z.email(), password: zod.password(), slug: zod.slug().optional() }),
) {}

export class UpdateSessionRequestDto extends createZodDto(
  z.object({ slug: zod.slug().optional(), termId: zod.id().optional() }),
) {}

export class OAuthAuthUrlQueryDto extends createZodDto(
  z.object({
    referralCode: z
      .string()
      .optional()
      .transform((value) => value?.toLowerCase().trim()),
    from: z.string().optional(),
  }),
) {}
