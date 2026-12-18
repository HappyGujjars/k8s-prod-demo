export const USER_ROLES = ['admin', 'user'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface PaginationMetaContract {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserResponse {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCountResponse {
  count: number;
  key: string;
  source: 'redis';
}

export interface PaginatedUsersResult {
  data: UserResponse[];
  meta: PaginationMetaContract;
}
