import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import {
  CountOptions,
  CreateOptions,
  FindAndCountOptions,
  Model,
  ModelStatic,
  Transaction,
  UpdateOptions,
  WhereOptions,
} from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import type { GetRecordOptions, IGenericDbFactory } from './db.interface';

@Injectable()
export class GenericDbFactory implements IGenericDbFactory {
  private readonly logger = new Logger(GenericDbFactory.name);

  constructor(@InjectConnection() private readonly sequelize: Sequelize) {}

  async getRecord<T extends Model>(
    model: ModelStatic<T>,
    options: GetRecordOptions<T> & { throwIfNotFound: true },
  ): Promise<T>;
  async getRecord<T extends Model>(
    model: ModelStatic<T>,
    options: GetRecordOptions<T>,
  ): Promise<T | null>;
  async getRecord<T extends Model>(
    model: ModelStatic<T>,
    options: GetRecordOptions<T>,
  ): Promise<T | null> {
    const { throwIfNotFound = false, entityLabel, ...findOptions } = options;
    const whereKeys = Object.keys(findOptions.where ?? {}).join(', ');
    this.logger.debug(`[getRecord] ⚪ ${model.name} | filters: [${whereKeys}]`);

    try {
      const record = await model.findOne(findOptions);
      if (!record) {
        this.logger.warn(`[getRecord] 🟡 ${model.name} not found`);
        if (throwIfNotFound) {
          throw new NotFoundException(`${entityLabel ?? model.name} not found`);
        }
      }
      return record;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      this.handleDbError('getRecord', model.name, err);
    }
  }

  async getRecordsAndCount<T extends Model>(
    model: ModelStatic<T>,
    options: FindAndCountOptions<T['_attributes']>,
  ): Promise<{ rows: T[]; count: number }> {
    this.logger.debug(`[getRecordsAndCount] ⚪ ${model.name}`);
    try {
      const result = await model.findAndCountAll(options);
      this.logger.debug(
        `[getRecordsAndCount] ⚪ ${model.name} -> ${result.rows.length}/${result.count}`,
      );
      return result;
    } catch (err) {
      this.handleDbError('getRecordsAndCount', model.name, err);
    }
  }

  async countRecords<T extends Model>(
    model: ModelStatic<T>,
    options?: CountOptions<T['_attributes']>,
  ): Promise<number> {
    try {
      return await model.count(options);
    } catch (err) {
      this.handleDbError('countRecords', model.name, err);
    }
  }

  async createRecord<T extends Model>(
    model: ModelStatic<T>,
    data: T['_creationAttributes'],
    options?: CreateOptions<T['_attributes']>,
  ): Promise<T> {
    this.logger.debug(
      `[createRecord] ⚪ ${model.name} | keys: [${Object.keys(data).join(', ')}]`,
    );
    try {
      const record = await model.create(data, options);
      const pk = model.primaryKeyAttribute || 'id';
      this.logger.log(
        `[createRecord] 🟢 ${model.name} created | ${pk}: ${this.resolvePkLabel(record, pk)}`,
      );
      return record;
    } catch (err) {
      this.handleDbError('createRecord', model.name, err);
    }
  }

  async updateRecord<T extends Model>(
    model: ModelStatic<T>,
    id: number | string,
    data: Partial<T['_attributes']>,
    options?: Omit<UpdateOptions<T['_attributes']>, 'where' | 'returning'>,
  ): Promise<T> {
    const pk = model.primaryKeyAttribute || 'id';
    this.logger.debug(`[updateRecord] ⚪ ${model.name} | ${pk}: ${id}`);
    try {
      const [affectedCount, updatedRows] = await model.update(data, {
        ...options,
        where: { [pk]: id } as WhereOptions<T['_attributes']>,
        returning: true,
      });
      if (affectedCount === 0 || updatedRows.length === 0) {
        this.logger.warn(
          `[updateRecord] 🟡 ${model.name} ${pk}:${id} not found`,
        );
        throw new NotFoundException(`${model.name} with id ${id} not found`);
      }
      this.logger.log(`[updateRecord] 🟢 ${model.name} ${pk}:${id} updated`);
      return updatedRows[0];
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      this.handleDbError('updateRecord', model.name, err);
    }
  }

  async deleteRecord<T extends Model>(
    model: ModelStatic<T>,
    id: number | string,
    transaction?: Transaction,
  ): Promise<number> {
    const pk = model.primaryKeyAttribute || 'id';
    this.logger.debug(`[deleteRecord] ⚪ ${model.name} | ${pk}: ${id}`);
    try {
      const deletedCount = await model.destroy({
        where: { [pk]: id } as WhereOptions<T['_attributes']>,
        ...(transaction ? { transaction } : {}),
      });
      if (deletedCount === 0) {
        this.logger.warn(
          `[deleteRecord] 🟡 ${model.name} ${pk}:${id} not found`,
        );
        throw new NotFoundException(`${model.name} with id ${id} not found`);
      }
      this.logger.log(`[deleteRecord] 🟢 ${model.name} ${pk}:${id} deleted`);
      return deletedCount;
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      this.handleDbError('deleteRecord', model.name, err);
    }
  }

  async runInTransaction<TResult>(
    work: (transaction: Transaction) => Promise<TResult>,
  ): Promise<TResult> {
    this.logger.debug('[runInTransaction] ⚪ Starting DB transaction');
    try {
      return await this.sequelize.transaction(work);
    } catch (err) {
      this.handleDbError('runInTransaction', 'Sequelize', err);
    }
  }

  private resolvePkLabel<T extends Model>(record: T, pk: string): string {
    const pkVal: unknown = record.get(pk);
    return typeof pkVal === 'string' || typeof pkVal === 'number'
      ? String(pkVal)
      : 'N/A';
  }

  private handleDbError(
    operation: string,
    modelName: string,
    err: unknown,
  ): never {
    this.logger.error(
      `[${operation}] 🔴 ${modelName} DB error`,
      err instanceof Error ? err.stack : String(err),
    );
    throw err;
  }
}
