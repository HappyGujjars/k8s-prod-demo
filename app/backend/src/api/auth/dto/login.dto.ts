import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z
    .string({ error: 'Email is required and must be a string' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ error: 'Password is required and must be a string' })
    .min(6, 'Password must be at least 6 characters long'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export class LoginSwaggerDto {
  @ApiProperty({ example: 'aarav@example.com' })
  email!: string;

  @ApiProperty({ example: 'Password@123', minLength: 6 })
  password!: string;
}
