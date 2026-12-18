import { User } from '../entities/user.entity';
import { UserResponse } from '../interfaces/user.interface';

export class UserMapper {
  static toResponse(user: User): UserResponse {
    return {
      userId: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };
  }

  static toResponseList(users: User[]): UserResponse[] {
    return users.map((user) => UserMapper.toResponse(user));
  }
}
