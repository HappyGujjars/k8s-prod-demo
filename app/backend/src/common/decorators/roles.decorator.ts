import { SetMetadata } from '@nestjs/common';
import type { AuthRole } from '../../shared/auth/jwt.types';

export const ROLES_KEY = 'roles';

/** Restricts access to routes based on the authenticated user's role. */
export const Roles = (...roles: AuthRole[]): ReturnType<typeof SetMetadata> =>
  SetMetadata(ROLES_KEY, roles);
