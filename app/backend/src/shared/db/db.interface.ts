import type {
  CountOptions,
  CreateOptions,
  FindAndCountOptions,
  FindOptions,
  Model,
  ModelStatic,
  Transaction,
  UpdateOptions,
} from 'sequelize';

export interface GetRecordOptions<T extends Model> extends FindOptions<
  T['_attributes']
> {
  throwIfNotFound?: boolean;
  entityLabel?: string;
}

export interface IGenericDbFactory {
  getRecord<T extends Model>(
    model: ModelStatic<T>,
    options: GetRecordOptions<T> & { throwIfNotFound: true },
  ): Promise<T>;
  getRecord<T extends Model>(
    model: ModelStatic<T>,
    options: GetRecordOptions<T>,
  ): Promise<T | null>;
  getRecordsAndCount<T extends Model>(
    model: ModelStatic<T>,
    options: FindAndCountOptions<T['_attributes']>,
  ): Promise<{ rows: T[]; count: number }>;
  countRecords<T extends Model>(
    model: ModelStatic<T>,
    options?: CountOptions<T['_attributes']>,
  ): Promise<number>;
  createRecord<T extends Model>(
    model: ModelStatic<T>,
    data: T['_creationAttributes'],
    options?: CreateOptions<T['_attributes']>,
  ): Promise<T>;
  updateRecord<T extends Model>(
    model: ModelStatic<T>,
    id: number | string,
    data: Partial<T['_attributes']>,
    options?: Omit<UpdateOptions<T['_attributes']>, 'where' | 'returning'>,
  ): Promise<T>;
  deleteRecord<T extends Model>(
    model: ModelStatic<T>,
    id: number | string,
    transaction?: Transaction,
  ): Promise<number>;
  runInTransaction<TResult>(
    work: (transaction: Transaction) => Promise<TResult>,
  ): Promise<TResult>;
}
