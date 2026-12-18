import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiErrorSwaggerDto } from '../../common/dto/api-response.swagger.dto';
import {
  PaginationQuerySchema,
  type PaginationQuery,
} from '../../common/pagination/pagination.schema';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { catchAsync } from '../../common/utils/catch-async.util';
import { JwtAuthGuard } from '../../shared/auth/jwt-auth.guard';
import { RolesGuard } from '../../shared/auth/roles.guard';
import { USER_SERVICE_TOKEN } from './constants/user.constants';
import {
  CreateUserSchema,
  CreateUserSwaggerDto,
  type CreateUserDto,
} from './dto/create-user.dto';
import {
  UpdateUserSchema,
  UpdateUserSwaggerDto,
  type UpdateUserDto,
} from './dto/update-user.dto';
import {
  DeleteUserEnvelopeSwaggerDto,
  PaginatedUsersEnvelopeSwaggerDto,
  UserCountEnvelopeSwaggerDto,
  UserEnvelopeSwaggerDto,
} from './dto/user-response.dto';
import type {
  IUserService,
  PaginatedUsersResult,
  UserCountResponse,
  UserResponse,
} from './interfaces/user.interface';

@ApiTags('users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Missing or invalid Bearer JWT token',
  type: ApiErrorSwaggerDto,
})
@ApiForbiddenResponse({
  description: 'Insufficient role permissions',
  type: ApiErrorSwaggerDto,
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'user')
@Controller()
export class UserController {
  constructor(
    @Inject(USER_SERVICE_TOKEN)
    private readonly userService: IUserService,
  ) {}

  @Post('users')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new user in Postgres and increment Redis count',
  })
  @ApiBody({ type: CreateUserSwaggerDto })
  @ApiCreatedResponse({ type: UserEnvelopeSwaggerDto })
  @ApiBadRequestResponse({
    description: 'Validation failed',
    type: ApiErrorSwaggerDto,
  })
  @ApiConflictResponse({
    description: 'Email already exists',
    type: ApiErrorSwaggerDto,
  })
  async createUser(
    @Body(new ZodValidationPipe(CreateUserSchema)) dto: CreateUserDto,
  ): Promise<UserResponse> {
    return catchAsync(() => this.userService.createUser(dto));
  }

  @Get('userCount')
  @ApiOperation({ summary: 'Get total user count directly from Redis' })
  @ApiOkResponse({ type: UserCountEnvelopeSwaggerDto })
  async getUserCountDirect(): Promise<UserCountResponse> {
    return catchAsync(() => this.userService.getUserCount());
  }

  @Get('users/count')
  @ApiOperation({
    summary: 'Get total user count directly from Redis (REST alias)',
  })
  @ApiOkResponse({ type: UserCountEnvelopeSwaggerDto })
  async getUserCountAlias(): Promise<UserCountResponse> {
    return catchAsync(() => this.userService.getUserCount());
  }

  @Get('users')
  @ApiOperation({ summary: 'Get paginated list of users from Postgres' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiOkResponse({ type: PaginatedUsersEnvelopeSwaggerDto })
  @ApiBadRequestResponse({
    description: 'Invalid pagination query',
    type: ApiErrorSwaggerDto,
  })
  async getUsers(
    @Query(new ZodValidationPipe(PaginationQuerySchema))
    query: PaginationQuery,
  ): Promise<PaginatedUsersResult> {
    return catchAsync(() => this.userService.getUsers(query));
  }

  @Get('users/:id')
  @ApiOperation({ summary: 'Get a single user by userId' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: UserEnvelopeSwaggerDto })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ApiErrorSwaggerDto,
  })
  async getUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserResponse> {
    return catchAsync(() => this.userService.getUserById(id));
  }

  @Put('users/:id')
  @ApiOperation({ summary: 'Update a user by userId (PUT)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateUserSwaggerDto })
  @ApiOkResponse({ type: UserEnvelopeSwaggerDto })
  @ApiBadRequestResponse({
    description: 'Validation failed',
    type: ApiErrorSwaggerDto,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ApiErrorSwaggerDto,
  })
  @ApiConflictResponse({
    description: 'Email already exists',
    type: ApiErrorSwaggerDto,
  })
  async replaceUser(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateUserSchema)) dto: UpdateUserDto,
  ): Promise<UserResponse> {
    return catchAsync(() => this.userService.updateUser(id, dto));
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Partially update a user by userId (PATCH)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateUserSwaggerDto })
  @ApiOkResponse({ type: UserEnvelopeSwaggerDto })
  @ApiBadRequestResponse({
    description: 'Validation failed',
    type: ApiErrorSwaggerDto,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ApiErrorSwaggerDto,
  })
  @ApiConflictResponse({
    description: 'Email already exists',
    type: ApiErrorSwaggerDto,
  })
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateUserSchema)) dto: UpdateUserDto,
  ): Promise<UserResponse> {
    return catchAsync(() => this.userService.updateUser(id, dto));
  }

  @Delete('users/:id')
  @ApiOperation({
    summary: 'Delete a user by userId and decrement Redis count',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({
    description: 'User deleted successfully',
    type: DeleteUserEnvelopeSwaggerDto,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ApiErrorSwaggerDto,
  })
  async deleteUser(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ deletedUserId: number }> {
    return catchAsync(() => this.userService.deleteUser(id));
  }
}
