import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import type { Transaction } from 'sequelize';
import { DB_FACTORY_TOKEN } from '../../../shared/db/db.constants';
import type { IGenericDbFactory } from '../../../shared/db/db.interface';
import { User } from '../entities/user.entity';
import {
  IUserRepository,
  UserAttributes,
  UserCreationAttributes,
} from '../interfaces/user.interface';
import { USER_QUERIES } from './user.queries';

@Injectable()
export class UserRepository implements IUserRepository {
  private readonly logger = new Logger(UserRepository.name);

  constructor(
    @InjectModel(User) private readonly userModel: typeof User,
    @Inject(DB_FACTORY_TOKEN) private readonly db: IGenericDbFactory,
  ) {}

  async findById(userId: number, transaction?: Transaction): Promise<User> {
    this.logger.debug(`[findById] ⚪ userId:${userId}`);
    return this.db.getRecord(this.userModel, {
      ...USER_QUERIES.findById(userId, transaction),
      throwIfNotFound: true,
      entityLabel: 'User',
    });
  }

  async findByEmail(
    email: string,
    transaction?: Transaction,
  ): Promise<User | null> {
    this.logger.debug('[findByEmail] ⚪ looking up user by email');
    return this.db.getRecord<User>(
      this.userModel,
      USER_QUERIES.findByEmail(email, transaction),
    );
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    this.logger.debug(
      '[findByEmailWithPassword] ⚪ looking up credentials by email',
    );
    return this.db.getRecord<User>(
      this.userModel,
      USER_QUERIES.findByEmailWithPassword(email),
    );
  }

  async findAllPaginated(
    page: number,
    limit: number,
  ): Promise<{ rows: User[]; count: number }> {
    this.logger.debug(`[findAllPaginated] ⚪ page:${page} limit:${limit}`);
    return this.db.getRecordsAndCount(
      this.userModel,
      USER_QUERIES.paginated(page, limit),
    );
  }

  async countAll(): Promise<number> {
    return this.db.countRecords(this.userModel);
  }

  async create(
    data: UserCreationAttributes,
    transaction?: Transaction,
  ): Promise<User> {
    return this.db.createRecord(
      this.userModel,
      data,
      transaction ? { transaction } : undefined,
    );
  }

  async update(
    userId: number,
    data: Partial<UserAttributes>,
    transaction?: Transaction,
  ): Promise<User> {
    return this.db.updateRecord(
      this.userModel,
      userId,
      data,
      transaction ? { transaction } : undefined,
    );
  }

  async delete(userId: number): Promise<number> {
    return this.db.deleteRecord(this.userModel, userId);
  }

  async runInTransaction<TResult>(
    work: (transaction: Transaction) => Promise<TResult>,
  ): Promise<TResult> {
    return this.db.runInTransaction(work);
  }
}
