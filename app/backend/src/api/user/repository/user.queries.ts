import { FindAndCountOptions, FindOptions, Transaction } from 'sequelize';
import { UserAttributes } from '../interfaces/user.interface';

export const USER_PUBLIC_ATTRIBUTES: Array<keyof UserAttributes> = [
  'user_id',
  'name',
  'email',
  'role',
  'is_active',
  'created_at',
  'updated_at',
];

export const USER_QUERIES = {
  findById(
    userId: number,
    transaction?: Transaction,
  ): FindOptions<UserAttributes> {
    return {
      where: { user_id: userId },
      attributes: USER_PUBLIC_ATTRIBUTES,
      ...(transaction ? { transaction } : {}),
    };
  },

  findByEmail(
    email: string,
    transaction?: Transaction,
  ): FindOptions<UserAttributes> {
    return {
      where: { email },
      attributes: USER_PUBLIC_ATTRIBUTES,
      ...(transaction ? { transaction } : {}),
    };
  },

  findByEmailWithPassword(email: string): FindOptions<UserAttributes> {
    return {
      where: { email },
      attributes: [...USER_PUBLIC_ATTRIBUTES, 'password_hash'],
    };
  },

  paginated(page: number, limit: number): FindAndCountOptions<UserAttributes> {
    return {
      attributes: USER_PUBLIC_ATTRIBUTES,
      order: [['user_id', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    };
  },
};
