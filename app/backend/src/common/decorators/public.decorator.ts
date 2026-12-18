import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = (): ReturnType<typeof SetMetadata> =>
  SetMetadata(IS_PUBLIC_KEY, true);

export const SKIP_ENVELOPE_KEY = 'skipEnvelope';
export const SkipEnvelope = (): ReturnType<typeof SetMetadata> =>
  SetMetadata(SKIP_ENVELOPE_KEY, true);
