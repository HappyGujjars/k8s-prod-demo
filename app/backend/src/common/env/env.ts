import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { Env, EnvSchema } from './env.schema';

function loadEnv(): Readonly<Env> {
  const logger = new Logger('EnvValidation');
  const rawEnv: Record<string, string | undefined> = {
    ...process.env,
    PORT: process.env.PORT ?? process.env.HTTP_PORT,
  };

  const parsed = EnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    logger.error(`🔴 Environment validation failed: ${details}`);
    process.exit(1);
  }

  return Object.freeze(parsed.data);
}

export const env: Readonly<Env> = loadEnv();
