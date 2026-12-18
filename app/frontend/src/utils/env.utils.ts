import { z } from 'zod';

const FrontendEnvSchema = z.object({
  VITE_API_BASE_URL: z.string().trim().min(1).default('/api'),
});

const parsed = FrontendEnvSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || undefined,
});

export const frontendEnv = parsed.success
  ? parsed.data
  : { VITE_API_BASE_URL: '/api' };
