import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { zod } from '@/common/schemas/zod';

export class LoginUserRequestDto extends createZodDto(
  z.object({ email: z.email(), password: zod.password(), slug: zod.slug().optional() }),
) {}

export class UpdateSessionRequestDto extends createZodDto(
  z.object({ slug: zod.slug().optional(), termId: zod.id().optional() }),
) {}
