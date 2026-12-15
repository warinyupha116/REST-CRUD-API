import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

import type { ZodSchema } from 'zod';

export function validateWithZod<T>(value: unknown, schema: ZodSchema<T>): T {
  const result = schema.safeParse(value);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.length > 0 ? issue.path.join('.') : 'body',
      message: issue.message,
    }));

    throw new BadRequestException({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors,
    });
  }

  return result.data;
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown) {
    return validateWithZod(value, this.schema);
  }
}
