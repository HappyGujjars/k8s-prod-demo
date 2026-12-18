import { USER_ROLES } from '../../../shared/types/user-contract.types';

export const USER_REPOSITORY_TOKEN = Symbol('USER_REPOSITORY_TOKEN');
export const USER_SERVICE_TOKEN = Symbol('USER_SERVICE_TOKEN');

export { USER_ROLES };

export const BCRYPT_SALT_ROUNDS = 12;
export const DEFAULT_CREATED_USER_PASSWORD = 'Password@123';

export const USER_CACHE_KEYS = {
  TOTAL_COUNT: 'users:total_count',
} as const;
