import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import bcrypt from 'bcryptjs';
import type { Transaction } from 'sequelize';
import { CACHE_SERVICE_TOKEN } from '../../shared/cache/cache.constants';
import type { ICacheService } from '../../shared/cache/cache.interface';
import {
  USER_CACHE_KEYS,
  USER_REPOSITORY_TOKEN,
} from './constants/user.constants';
import { User } from './entities/user.entity';
import type { IUserRepository } from './interfaces/user.interface';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let findByIdMock: jest.Mock;
  let findByEmailMock: jest.Mock;
  let findByEmailWithPasswordMock: jest.Mock;
  let createMock: jest.Mock;
  let updateMock: jest.Mock;
  let deleteMock: jest.Mock;
  let countAllMock: jest.Mock;
  let cacheGetMock: jest.Mock;
  let cacheIncrMock: jest.Mock;
  let cacheDecrMock: jest.Mock;

  const mockUser = {
    user_id: 1,
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    role: 'admin',
    is_active: true,
    created_at: new Date('2026-11-28T10:00:00.000Z'),
    updated_at: new Date('2026-11-28T10:00:00.000Z'),
  } as unknown as User;

  beforeEach(async () => {
    findByIdMock = jest.fn();
    findByEmailMock = jest.fn();
    findByEmailWithPasswordMock = jest.fn();
    createMock = jest.fn();
    updateMock = jest.fn();
    deleteMock = jest.fn();
    countAllMock = jest.fn();
    cacheGetMock = jest.fn();
    cacheIncrMock = jest.fn();
    cacheDecrMock = jest.fn();

    const repository: IUserRepository = {
      findById: findByIdMock,
      findByEmail: findByEmailMock,
      findByEmailWithPassword: findByEmailWithPasswordMock,
      findAllPaginated: jest.fn(),
      countAll: countAllMock,
      create: createMock,
      update: updateMock,
      delete: deleteMock,
      runInTransaction: jest.fn(
        async <TResult>(
          work: (transaction: Transaction) => Promise<TResult>,
        ): Promise<TResult> => work({} as Transaction),
      ),
    };

    const cacheService: ICacheService = {
      get: cacheGetMock,
      set: jest.fn(),
      setIfAbsent: jest.fn(),
      incr: cacheIncrMock,
      decr: cacheDecrMock,
      del: jest.fn(),
      ping: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: USER_REPOSITORY_TOKEN, useValue: repository },
        { provide: CACHE_SERVICE_TOKEN, useValue: cacheService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('creates user in DB and increments Redis count', async () => {
    findByEmailMock.mockResolvedValue(null);
    createMock.mockResolvedValue(mockUser);
    cacheGetMock.mockResolvedValue('0');
    cacheIncrMock.mockResolvedValue(1);

    const created = await service.createUser({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      role: 'admin',
      password: 'Password@123',
    });

    expect(created.userId).toBe(1);
    expect(created.email).toBe('aarav@example.com');
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(cacheIncrMock).toHaveBeenCalledWith(USER_CACHE_KEYS.TOTAL_COUNT);
  });

  it('throws ConflictException when email already exists', async () => {
    findByEmailMock.mockResolvedValue(mockUser);

    await expect(
      service.createUser({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        role: 'user',
      }),
    ).rejects.toThrow(ConflictException);

    expect(cacheIncrMock).not.toHaveBeenCalled();
  });

  it('updates user inside transaction and prevents duplicate emails', async () => {
    findByIdMock.mockResolvedValue(mockUser);
    findByEmailMock.mockResolvedValue({ ...mockUser, user_id: 2 });

    await expect(
      service.updateUser(1, { email: 'taken@example.com' }),
    ).rejects.toThrow(ConflictException);

    findByEmailMock.mockResolvedValue(null);
    updateMock.mockResolvedValue({ ...mockUser, name: 'Updated Name' });

    const updated = await service.updateUser(1, { name: 'Updated Name' });
    expect(updated.name).toBe('Updated Name');
  });

  it('verifies valid user credentials and rejects wrong password', async () => {
    const hash = await bcrypt.hash('Password@123', 4);
    findByEmailWithPasswordMock.mockResolvedValue({
      ...mockUser,
      password_hash: hash,
    });

    const verified = await service.verifyCredentials(
      'aarav@example.com',
      'Password@123',
    );
    expect(verified.email).toBe('aarav@example.com');

    await expect(
      service.verifyCredentials('aarav@example.com', 'WrongPass'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('reads userCount directly from Redis without hitting DB', async () => {
    cacheGetMock.mockResolvedValue('42');

    const result = await service.getUserCount();

    expect(result).toEqual({
      count: 42,
      key: USER_CACHE_KEYS.TOTAL_COUNT,
      source: 'redis',
    });
    expect(countAllMock).not.toHaveBeenCalled();
  });

  it('deletes user in DB and decrements Redis count', async () => {
    deleteMock.mockResolvedValue(1);
    cacheGetMock.mockResolvedValue('3');
    cacheDecrMock.mockResolvedValue(2);

    const result = await service.deleteUser(1);

    expect(result).toEqual({ deletedUserId: 1 });
    expect(cacheDecrMock).toHaveBeenCalledWith(USER_CACHE_KEYS.TOTAL_COUNT);
  });

  it('propagates NotFoundException when deleting missing user', async () => {
    deleteMock.mockRejectedValue(new NotFoundException('User not found'));

    await expect(service.deleteUser(999)).rejects.toThrow(NotFoundException);
    expect(cacheDecrMock).not.toHaveBeenCalled();
  });
});
