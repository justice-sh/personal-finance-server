import { Prettify } from '@/types/utils';

export type WithOption<T extends object> = Prettify<Partial<Record<keyof T, true>>>;
