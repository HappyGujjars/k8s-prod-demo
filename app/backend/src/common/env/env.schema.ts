import { z } from 'zod';

const booleanStringSchema = z
  .union([z.boolean(), z.string()], {
    error: 'DB_SYNC must be a boolean or boolean string',
  })
  .transform((val: boolean | string): boolean => {
    if (typeof val === 'boolean') return val;
    return val.trim().toLowerCase() === 'true';
  });

export const EnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'], {
      error: 'NODE_ENV must be development, production, or test',
    })
    .default('development'),
  PORT: z.coerce
    .number({ error: 'PORT must be a valid port number' })
    .int('PORT must be an integer')
    .min(1, 'PORT must be at least 1')
    .max(65535, 'PORT must be at most 65535')
    .default(3000),
  DB_HOST: z
    .string({ error: 'DB_HOST is required' })
    .trim()
    .min(1, 'DB_HOST cannot be empty')
    .default('localhost'),
  DB_PORT: z.coerce
    .number({ error: 'DB_PORT must be a valid port number' })
    .int('DB_PORT must be an integer')
    .min(1, 'DB_PORT must be at least 1')
    .max(65535, 'DB_PORT must be at most 65535')
    .default(5432),
  DB_USER: z
    .string({ error: 'DB_USER is required' })
    .trim()
    .min(1, 'DB_USER cannot be empty')
    .default('postgres'),
  DB_PASSWORD: z
    .string({ error: 'DB_PASSWORD is required' })
    .min(1, 'DB_PASSWORD cannot be empty')
    .default('secret'),
  DB_NAME: z
    .string({ error: 'DB_NAME is required' })
    .trim()
    .min(1, 'DB_NAME cannot be empty')
    .default('postgres'),
  DB_SYNC: booleanStringSchema.default(true),
  REDIS_HOST: z
    .string({ error: 'REDIS_HOST is required' })
    .trim()
    .min(1, 'REDIS_HOST cannot be empty')
    .default('localhost'),
  REDIS_PORT: z.coerce
    .number({ error: 'REDIS_PORT must be a valid port number' })
    .int('REDIS_PORT must be an integer')
    .min(1, 'REDIS_PORT must be at least 1')
    .max(65535, 'REDIS_PORT must be at most 65535')
    .default(6379),
  REDIS_PASSWORD: z
    .string({ error: 'REDIS_PASSWORD must be a string' })
    .trim()
    .optional()
    .default(''),
  CORS_ORIGIN: z
    .string({ error: 'CORS_ORIGIN must be a comma-separated string' })
    .trim()
    .min(1, 'CORS_ORIGIN cannot be empty')
    .default('http://localhost:5173,http://localhost:8080,http://localhost'),
  JWT_ISSUER: z
    .string({ error: 'JWT_ISSUER is required' })
    .trim()
    .min(1, 'JWT_ISSUER cannot be empty')
    .default('k8withwhy-auth'),
  JWT_EXPIRES_IN: z
    .string({ error: 'JWT_EXPIRES_IN is required' })
    .trim()
    .min(1, 'JWT_EXPIRES_IN cannot be empty')
    .default('1h'),
  JWT_KEY_ID: z
    .string({ error: 'JWT_KEY_ID is required' })
    .trim()
    .min(1, 'JWT_KEY_ID cannot be empty')
    .default('k8withwhy-key-1'),
  JWT_PRIVATE_KEY: z
    .string({ error: 'JWT_PRIVATE_KEY must be a PEM string' })
    .trim()
    .optional()
    .default(''),
});

export type Env = z.infer<typeof EnvSchema>;
