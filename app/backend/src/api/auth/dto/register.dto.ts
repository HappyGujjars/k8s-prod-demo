import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
import { USER_ROLES } from '../../../shared/types/user-contract.types';

export const RegisterSchema = z.object({
  name: z
    .string({ error: 'Name is required and must be a string' })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(120, 'Name must not exceed 120 characters'),
  email: z
    .string({ error: 'Email is required and must be a string' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address')
    .max(255, 'Email must not exceed 255 characters'),
  password: z
    .string({ error: 'Password is required and must be a string' })
    .min(6, 'Password must be at least 6 characters long')
    .max(100, 'Password must not exceed 100 characters'),
  role: z
    .enum(USER_ROLES, {
      error: 'Role must be either admin or user',
    })
    .default('user'),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;

export class RegisterSwaggerDto {
  @ApiProperty({ example: 'Aarav Sharma', minLength: 2, maxLength: 120 })
  name!: string;

  @ApiProperty({ example: 'aarav@example.com' })
  email!: string;

  @ApiProperty({ example: 'Password@123', minLength: 6, maxLength: 100 })
  password!: string;

  @ApiPropertyOptional({ enum: USER_ROLES, default: 'user', example: 'admin' })
  role?: 'admin' | 'user';
}
