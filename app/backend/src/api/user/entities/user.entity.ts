import {
  AutoIncrement,
  Column,
  CreatedAt,
  DataType,
  DeletedAt,
  Index,
  Model,
  PrimaryKey,
  Table,
  Unique,
  UpdatedAt,
} from 'sequelize-typescript';
import { USER_ROLES } from '../constants/user.constants';
import type {
  UserAttributes,
  UserCreationAttributes,
  UserRole,
} from '../interfaces/user.interface';

@Table({
  tableName: 'users',
  paranoid: true,
  underscored: true,
  timestamps: true,
})
export class User extends Model<UserAttributes, UserCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER, field: 'user_id' })
  declare user_id: number;

  @Column({ type: DataType.STRING(120), allowNull: false })
  declare name: string;

  @Unique
  @Index
  @Column({ type: DataType.STRING(255), allowNull: false })
  declare email: string;

  @Index
  @Column({
    type: DataType.ENUM(...USER_ROLES),
    allowNull: false,
    defaultValue: 'user',
  })
  declare role: UserRole;

  @Index
  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active',
  })
  declare is_active: boolean;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'password_hash',
  })
  declare password_hash: string | null;

  @CreatedAt
  @Column({ type: DataType.DATE, field: 'created_at' })
  declare created_at: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE, field: 'updated_at' })
  declare updated_at: Date;

  @DeletedAt
  @Column({ type: DataType.DATE, field: 'deleted_at' })
  declare deleted_at: Date | null;
}
