export const API_URLS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    BY_ID: (userId: number): string => `/users/${userId}`,
    COUNT: '/userCount',
  },
  HEALTH: {
    CHECK: '/health',
  },
} as const;
