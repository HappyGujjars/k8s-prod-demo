import { z } from 'zod';
import { UserRoleSchema, UserSchema } from './user.schema';

export const LoginSchema = z.object({
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),
  password: z
    .string({ error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters long'),
});

export type TLoginValues = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  name: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(120, 'Name must not exceed 120 characters'),
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address')
    .max(255, 'Email must not exceed 255 characters'),
  password: z
    .string({ error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters long')
    .max(100, 'Password must not exceed 100 characters'),
  role: UserRoleSchema,
});

export type TRegisterValues = z.infer<typeof RegisterSchema>;

export const AuthTokenDataSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.string().min(1),
  user: UserSchema,
});

export type TAuthTokenData = z.infer<typeof AuthTokenDataSchema>;

export const AuthTokenEnvelopeSchema = z.object({
  success: z.literal(true),
  data: AuthTokenDataSchema,
  timestamp: z.string(),
});
