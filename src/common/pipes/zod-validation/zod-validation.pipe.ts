import z from 'zod';
import { ZodDto } from 'nestjs-zod';
import { zod } from '@/common/schemas/zod';
import { ArgumentMetadata, BadRequestException, Injectable, Logger, PipeTransform } from '@nestjs/common';

@Injectable()
export class ZodValidationPipe<S extends z.ZodTypeAny, T extends z.infer<S>> implements PipeTransform {
  private readonly logger: Logger = new Logger(ZodValidationPipe.name);

  constructor(
    private schema?: S | ZodDto<any>,
    private preprocess: PreprocessFn<T> = (data) => data as T,
  ) {}

  transform(value: unknown, metadata: ArgumentMetadata) {
    const metatype = metadata.metatype as NestJsZodMetatype | undefined;

    const schema = this.parseSchema(this.schema) ?? this.extractZodSchema(metatype);
    if (!schema) return value;

    const result = schema.safeParse(this.preprocess(value));
    if (result.success) {
      return result.data as unknown;
    }

    this.logger.error({ message: 'Zod validation failed', errors: result.error, value });
    throw new BadRequestException(zod.formatError(result).message);
  }

  private parseSchema(dto?: ZodDto<any> | z.ZodTypeAny): z.ZodTypeAny | undefined {
    if (!dto) return undefined;
    return this.isZodSchema(dto) ? dto : this.extractZodSchema(dto);
  }

  private extractZodSchema(data?: NestJsZodMetatype): z.ZodTypeAny | undefined {
    if (!data) return undefined;
    if (data.isZodDto && this.isZodSchema(data.schema)) return data.schema;
    return undefined;
  }

  private isZodSchema(value: unknown): value is z.ZodTypeAny {
    return Boolean(value && typeof value === 'object' && 'safeParse' in value);
  }
}

// NOTE: this is useful if you used `createZodDto` from `nestjs-zod`
interface NestJsZodMetatype {
  isZodDto?: boolean;
  schema?: z.ZodTypeAny;
}

type PreprocessFn<T> = (data: unknown) => T;

export function createZodValidationPipe<S extends z.ZodTypeAny, T extends z.infer<S>>(
  schema?: S | ZodDto<any>,
  preprocess?: PreprocessFn<T>,
) {
  return new ZodValidationPipe(schema, preprocess);
}
