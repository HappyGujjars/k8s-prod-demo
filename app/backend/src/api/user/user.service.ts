import {
  ConflictException,
  Inject,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { Transaction, UniqueConstraintError } from 'sequelize';
import { PaginationQuery } from '../../common/pagination/pagination.schema';
import { BaseService } from '../../shared/base/base.service';
import { CACHE_SERVICE_TOKEN } from '../../shared/cache/cache.constants';
import type { ICacheService } from '../../shared/cache/cache.interface';
import {
  BCRYPT_SALT_ROUNDS,
  DEFAULT_CREATED_USER_PASSWORD,
  USER_CACHE_KEYS,
  USER_REPOSITORY_TOKEN,
} from './constants/user.constants';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import type {
  IUserRepository,
  IUserService,
  PaginatedUsersResult,
  UserAttributes,
  UserCountResponse,
  UserResponse,
} from './interfaces/user.interface';
import { UserMapper } from './mapper/user.mapper';

@Injectable()
export class UserService
  extends BaseService<IUserRepository>
  implements IUserService, OnModuleInit
{
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    repository: IUserRepository,
    @Inject(CACHE_SERVICE_TOKEN)
    private readonly redisCache: ICacheService,
  ) {
    super(repository, UserService.name, redisCache);
  }

  async onModuleInit(): Promise<void> {
    try {
      const dbCount = await this.repository.countAll();
      const seeded = await this.redisCache.setIfAbsent(
        USER_CACHE_KEYS.TOTAL_COUNT,
        dbCount,
      );
      this.logger.log(
        seeded
          ? `🟢 Seeded Redis ${USER_CACHE_KEYS.TOTAL_COUNT} = ${dbCount}`
          : `🟢 Redis ${USER_CACHE_KEYS.TOTAL_COUNT} already initialized`,
      );
    } catch (err) {
      this.logger.warn(
        `🟡 Could not seed Redis user count on startup: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async createUser(dto: CreateUserDto): Promise<UserResponse> {
    const passwordHash = await bcrypt.hash(
      dto.password ?? DEFAULT_CREATED_USER_PASSWORD,
      BCRYPT_SALT_ROUNDS,
    );

    const user = await this.repository.runInTransaction((tx) =>
      this.createWithinTransaction(dto, passwordHash, tx),
    );

    await this.incrementRedisCountAfterCreate();
    return UserMapper.toResponse(user);
  }

  async verifyCredentials(
    email: string,
    password: string,
  ): Promise<UserResponse> {
    const user = await this.repository.findByEmailWithPassword(
      email.trim().toLowerCase(),
    );

    if (!user || !user.password_hash) {
      this.logger.warn('🟡 Login rejected: user not found or missing password');
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.is_active) {
      this.logger.warn(`🟡 Login rejected: inactive userId=${user.user_id}`);
      throw new UnauthorizedException('This user account is inactive');
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      this.logger.warn(
        `🟡 Login rejected: password mismatch userId=${user.user_id}`,
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    return UserMapper.toResponse(user);
  }

  async getUsers(query: PaginationQuery): Promise<PaginatedUsersResult> {
    const { rows, count } = await this.repository.findAllPaginated(
      query.page,
      query.limit,
    );

    return {
      data: UserMapper.toResponseList(rows),
      meta: this.createPaginationMeta(query, count),
    };
  }

  async getUserById(userId: number): Promise<UserResponse> {
    const user = this.ensureExists(
      await this.repository.findById(userId),
      'User',
    );
    return UserMapper.toResponse(user);
  }

  async updateUser(userId: number, dto: UpdateUserDto): Promise<UserResponse> {
    const updated = await this.repository.runInTransaction((tx) =>
      this.updateWithinTransaction(userId, dto, tx),
    );
    return UserMapper.toResponse(updated);
  }

  async deleteUser(userId: number): Promise<{ deletedUserId: number }> {
    await this.repository.delete(userId);
    await this.decrementRedisCountAfterDelete();
    return { deletedUserId: userId };
  }

  async getUserCount(): Promise<UserCountResponse> {
    const raw = await this.getCachedValue(USER_CACHE_KEYS.TOTAL_COUNT);
    const parsed = raw !== null ? Number(raw) : 0;
    const count = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;

    this.logger.log(
      `🟢 Fetched user count from Redis (${USER_CACHE_KEYS.TOTAL_COUNT}): ${count}`,
    );

    return {
      count,
      key: USER_CACHE_KEYS.TOTAL_COUNT,
      source: 'redis',
    };
  }

  private async createWithinTransaction(
    dto: CreateUserDto,
    passwordHash: string,
    transaction: Transaction,
  ): Promise<User> {
    const existing = await this.repository.findByEmail(dto.email, transaction);
    if (existing) {
      this.logger.warn('🟡 Duplicate email registration blocked');
      throw new ConflictException('A user with this email already exists');
    }

    try {
      return await this.repository.create(
        {
          name: dto.name,
          email: dto.email,
          role: dto.role,
          password_hash: passwordHash,
        },
        transaction,
      );
    } catch (err) {
      this.mapUniqueConstraintError(err);
    }
  }

  private async updateWithinTransaction(
    userId: number,
    dto: UpdateUserDto,
    transaction: Transaction,
  ): Promise<User> {
    const current = await this.repository.findById(userId, transaction);
    if (dto.email && dto.email !== current.email) {
      const owner = await this.repository.findByEmail(dto.email, transaction);
      if (owner) {
        throw new ConflictException('A user with this email already exists');
      }
    }

    try {
      return await this.repository.update(
        userId,
        this.buildUserPatch(dto),
        transaction,
      );
    } catch (err) {
      this.mapUniqueConstraintError(err);
    }
  }

  private buildUserPatch(dto: UpdateUserDto): Partial<UserAttributes> {
    return {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.email !== undefined ? { email: dto.email } : {}),
      ...(dto.role !== undefined ? { role: dto.role } : {}),
      ...(dto.isActive !== undefined ? { is_active: dto.isActive } : {}),
    };
  }

  private mapUniqueConstraintError(err: unknown): never {
    if (err instanceof UniqueConstraintError) {
      throw new ConflictException('A user with this email already exists');
    }
    throw err;
  }

  private async incrementRedisCountAfterCreate(): Promise<void> {
    const current = await this.getCachedValue(USER_CACHE_KEYS.TOTAL_COUNT);
    if (current === null) {
      const dbCount = await this.repository.countAll();
      await this.setCachedValue(USER_CACHE_KEYS.TOTAL_COUNT, dbCount);
      this.logger.log(
        `🟢 Initialized Redis ${USER_CACHE_KEYS.TOTAL_COUNT} = ${dbCount}`,
      );
      return;
    }

    const updated = await this.redisCache.incr(USER_CACHE_KEYS.TOTAL_COUNT);
    this.logger.log(
      `🟢 Incremented Redis ${USER_CACHE_KEYS.TOTAL_COUNT} -> ${updated}`,
    );
  }

  private async decrementRedisCountAfterDelete(): Promise<void> {
    const current = await this.getCachedValue(USER_CACHE_KEYS.TOTAL_COUNT);
    if (current === null) {
      const dbCount = await this.repository.countAll();
      await this.setCachedValue(USER_CACHE_KEYS.TOTAL_COUNT, dbCount);
      return;
    }

    const updated = await this.redisCache.decr(USER_CACHE_KEYS.TOTAL_COUNT);
    this.logger.log(
      `🟢 Decremented Redis ${USER_CACHE_KEYS.TOTAL_COUNT} -> ${updated}`,
    );
  }
}
