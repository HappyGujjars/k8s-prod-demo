import { ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
import { USER_ROLES } from '../constants/user.constants';

export const UpdateUserSchema = z
  .object({
    name: z
      .string({ error: 'Name must be a string' })
      .trim()
      .min(2, 'Name must be at least 2 characters long')
      .max(120, 'Name must not exceed 120 characters')
      .optional(),
    email: z
      .string({ error: 'Email must be a string' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(255, 'Email must not exceed 255 characters')
      .optional(),
    role: z
      .enum(USER_ROLES, {
        error: 'Role must be either admin or user',
      })
      .optional(),
    isActive: z
      .boolean({ error: 'isActive must be a boolean value' })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update the user',
  });

export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;

export class UpdateUserSwaggerDto {
  @ApiPropertyOptional({ example: 'Aarav Sharma' })
  name?: string;

  @ApiPropertyOptional({ example: 'aarav.updated@example.com' })
  email?: string;

  @ApiPropertyOptional({ enum: USER_ROLES, example: 'admin' })
  role?: 'admin' | 'user';

  @ApiPropertyOptional({ example: true })
  isActive?: boolean;
}
