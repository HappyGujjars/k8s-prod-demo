import type { Transaction } from 'sequelize';
import type { PaginationQuery } from '../../../common/pagination/pagination.schema';
import type {
  PaginatedUsersResult,
  UserCountResponse,
  UserResponse,
  UserRole,
} from '../../../shared/types/user-contract.types';
import type { CreateUserDto } from '../dto/create-user.dto';
import type { UpdateUserDto } from '../dto/update-user.dto';
import type { User } from '../entities/user.entity';

export type { PaginatedUsersResult, UserCountResponse, UserResponse, UserRole };

export interface UserAttributes {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  password_hash: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface UserCreationAttributes {
  name: string;
  email: string;
  role?: UserRole;
  is_active?: boolean;
  password_hash?: string | null;
}

export interface IUserRepository {
  findById(userId: number, transaction?: Transaction): Promise<User>;
  findByEmail(email: string, transaction?: Transaction): Promise<User | null>;
  findByEmailWithPassword(email: string): Promise<User | null>;
  findAllPaginated(
    page: number,
    limit: number,
  ): Promise<{ rows: User[]; count: number }>;
  countAll(): Promise<number>;
  create(
    data: UserCreationAttributes,
    transaction?: Transaction,
  ): Promise<User>;
  update(
    userId: number,
    data: Partial<UserAttributes>,
    transaction?: Transaction,
  ): Promise<User>;
  delete(userId: number): Promise<number>;
  runInTransaction<TResult>(
    work: (transaction: Transaction) => Promise<TResult>,
  ): Promise<TResult>;
}

export interface IUserService {
  createUser(dto: CreateUserDto): Promise<UserResponse>;
  verifyCredentials(email: string, password: string): Promise<UserResponse>;
  getUsers(query: PaginationQuery): Promise<PaginatedUsersResult>;
  getUserById(userId: number): Promise<UserResponse>;
  updateUser(userId: number, dto: UpdateUserDto): Promise<UserResponse>;
  deleteUser(userId: number): Promise<{ deletedUserId: number }>;
  getUserCount(): Promise<UserCountResponse>;
}
