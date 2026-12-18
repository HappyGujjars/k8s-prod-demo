import { z } from 'zod';
import { USER_ROLES, type UserRole } from '../types/user-contract.types';

export type AuthRole = UserRole;

export interface JwtUserClaims {
  userId: number;
  email: string;
  name: string;
  role: AuthRole;
}

export const JwtUserPayloadSchema = z.object({
  userId: z.number({ error: 'JWT userId must be a number' }).int(),
  email: z.string({ error: 'JWT email must be a string' }).email(),
  name: z.string({ error: 'JWT name must be a string' }).min(1),
  role: z.enum(USER_ROLES, { error: 'JWT role is invalid' }),
  sub: z.string({ error: 'JWT sub must be a string' }),
  iss: z.string({ error: 'JWT iss must be a string' }),
  iat: z.number({ error: 'JWT iat must be a number' }),
  exp: z.number({ error: 'JWT exp must be a number' }),
});

export type JwtUserPayload = z.infer<typeof JwtUserPayloadSchema>;

export interface JwkPublicKey {
  kty: string;
  n?: string;
  e?: string;
  kid: string;
  use: 'sig';
  alg: 'RS256';
}

export interface JwksResponse {
  keys: JwkPublicKey[];
}

export interface IJwtKeyService {
  signAccessToken(claims: JwtUserClaims): string;
  verifyAccessToken(token: string): JwtUserPayload;
  getJwks(): JwksResponse;
}
