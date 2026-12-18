import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from './zod-validation.pipe';

describe('ZodValidationPipe', () => {
  const schema = z.object({
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
  });

  it('returns parsed and normalized payload on valid input', () => {
    const pipe = new ZodValidationPipe(schema);
    expect(pipe.transform({ email: '  Aarav@Example.COM  ' })).toEqual({
      email: 'aarav@example.com',
    });
  });

  it('throws BadRequestException with field-level errors on invalid input', () => {
    const pipe = new ZodValidationPipe(schema);
    try {
      pipe.transform({ email: 'not-an-email' });
      fail('Expected BadRequestException');
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      const response = (err as BadRequestException).getResponse() as {
        message: string;
        errors: Array<{ field: string; message: string }>;
      };
      expect(response.message).toBe('Please provide a valid email address');
      expect(response.errors[0]).toEqual({
        field: 'email',
        message: 'Please provide a valid email address',
      });
    }
  });
});
