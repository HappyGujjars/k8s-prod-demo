import { z } from 'zod';
import { USER_ROLES } from '../constants/app.constants';

export const UserRoleSchema = z.enum(USER_ROLES, {
  error: 'Role must be either admin or user',
});

export type TUserRole = z.infer<typeof UserRoleSchema>;

export const UserSchema = z.object({
  userId: z.number({ error: 'User ID must be a number' }).int(),
  name: z.string({ error: 'Name must be a string' }).min(1),
  email: z.string({ error: 'Email must be a string' }).email(),
  role: UserRoleSchema,
  isActive: z.boolean({ error: 'isActive must be a boolean' }),
  createdAt: z.string({ error: 'createdAt must be a timestamp string' }),
  updatedAt: z.string({ error: 'updatedAt must be a timestamp string' }),
});

export type TUser = z.infer<typeof UserSchema>;

export const CreateUserSchema = z.object({
  name: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(120, 'Name must not exceed 120 characters'),
  email: z
    .string({ error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(255, 'Email must not exceed 255 characters'),
  role: UserRoleSchema,
  password: z
    .union([
      z.literal(''),
      z
        .string({ error: 'Password must be a string' })
        .min(6, 'Password must be at least 6 characters long')
        .max(100, 'Password must not exceed 100 characters'),
    ])
    .optional()
    .transform((value) =>
      value && value.trim().length > 0 ? value : undefined,
    ),
});

export type TCreateUserFormInput = z.input<typeof CreateUserSchema>;
export type TCreateUserValues = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = z
  .object({
    name: z
      .string({ error: 'Full name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters long')
      .max(120, 'Name must not exceed 120 characters'),
    email: z
      .string({ error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .email('Please enter a valid email address')
      .max(255, 'Email must not exceed 255 characters'),
    role: UserRoleSchema,
    isActive: z.boolean({ error: 'Active status must be a boolean' }),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update the user',
  });

export type TUpdateUserValues = z.infer<typeof UpdateUserSchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().min(0),
  totalPages: z.number().int().min(1),
});

export type TPaginationMeta = z.infer<typeof PaginationMetaSchema>;

export const UserEnvelopeSchema = z.object({
  success: z.literal(true),
  data: UserSchema,
  timestamp: z.string(),
});

export const PaginatedUsersEnvelopeSchema = z.object({
  success: z.literal(true),
  data: z.array(UserSchema),
  meta: PaginationMetaSchema,
  timestamp: z.string(),
});

export type TPaginatedUsersResponse = {
  users: TUser[];
  meta: TPaginationMeta;
};

export const UserCountDataSchema = z.object({
  count: z.number().int().min(0),
  key: z.string(),
  source: z.literal('redis'),
});

export type TUserCountData = z.infer<typeof UserCountDataSchema>;

export const UserCountEnvelopeSchema = z.object({
  success: z.literal(true),
  data: UserCountDataSchema,
  timestamp: z.string(),
});

export const DeleteUserDataSchema = z.object({
  deletedUserId: z.number().int(),
});

export type TDeleteUserData = z.infer<typeof DeleteUserDataSchema>;

export const DeleteUserEnvelopeSchema = z.object({
  success: z.literal(true),
  data: DeleteUserDataSchema,
  timestamp: z.string(),
});

export const HealthDataSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  postgres: z.enum(['up', 'down']),
  redis: z.enum(['up', 'down']),
});

export type THealthData = z.infer<typeof HealthDataSchema>;

export const HealthEnvelopeSchema = z.object({
  success: z.literal(true),
  data: HealthDataSchema,
  timestamp: z.string(),
});

export interface IApiTraceEntry {
  id: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  timestamp: string;
  ok: boolean;
  note?: string;
}
