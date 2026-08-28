import { z } from 'zod';
import { envSchema } from '@/config/schema/env.schema';

export type EnvData = z.infer<ReturnType<typeof envSchema>>;

/* eslint-disable @typescript-eslint/no-namespace, @typescript-eslint/no-empty-object-type */
declare global {
  namespace NodeJS {
    interface ProcessEnv extends EnvData {}
  }
}
