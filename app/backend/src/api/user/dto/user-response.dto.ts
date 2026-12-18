import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaSwaggerDto } from '../../../common/dto/api-response.swagger.dto';
import { USER_ROLES } from '../constants/user.constants';

export class UserResponseSwaggerDto {
  @ApiProperty({ example: 1 })
  userId!: number;

  @ApiProperty({ example: 'Aarav Sharma' })
  name!: string;

  @ApiProperty({ example: 'aarav@example.com' })
  email!: string;

  @ApiProperty({ enum: USER_ROLES, example: 'user' })
  role!: 'admin' | 'user';

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-11-28T17:20:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-11-28T17:20:00.000Z' })
  updatedAt!: Date;
}

export class UserCountResponseSwaggerDto {
  @ApiProperty({ example: 5 })
  count!: number;

  @ApiProperty({ example: 'users:total_count' })
  key!: string;

  @ApiProperty({ example: 'redis' })
  source!: 'redis';
}

export class DeleteUserResponseSwaggerDto {
  @ApiProperty({ example: 1 })
  deletedUserId!: number;
}

export class UserEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: UserResponseSwaggerDto })
  data!: UserResponseSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}

export class PaginatedUsersEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: [UserResponseSwaggerDto] })
  data!: UserResponseSwaggerDto[];

  @ApiProperty({ type: PaginationMetaSwaggerDto })
  meta!: PaginationMetaSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}

export class UserCountEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: UserCountResponseSwaggerDto })
  data!: UserCountResponseSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}

export class DeleteUserEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: DeleteUserResponseSwaggerDto })
  data!: DeleteUserResponseSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}
