import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public, SkipEnvelope } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiErrorSwaggerDto } from '../../common/dto/api-response.swagger.dto';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { catchAsync } from '../../common/utils/catch-async.util';
import { JwtAuthGuard } from '../../shared/auth/jwt-auth.guard';
import type { JwksResponse, JwtUserPayload } from '../../shared/auth/jwt.types';
import { RolesGuard } from '../../shared/auth/roles.guard';
import type { UserResponse } from '../../shared/types/user-contract.types';
import { AUTH_SERVICE_TOKEN } from './constants/auth.constants';
import {
  AuthProfileEnvelopeSwaggerDto,
  AuthTokenEnvelopeSwaggerDto,
  JwksResponseSwaggerDto,
} from './dto/auth-response.dto';
import { LoginSchema, LoginSwaggerDto, type LoginDto } from './dto/login.dto';
import {
  RegisterSchema,
  RegisterSwaggerDto,
  type RegisterDto,
} from './dto/register.dto';
import type {
  AuthTokenResponse,
  IAuthService,
} from './interfaces/auth.interface';

@ApiTags('auth')
@Controller()
export class AuthController {
  constructor(
    @Inject(AUTH_SERVICE_TOKEN)
    private readonly authService: IAuthService,
  ) {}

  @Public()
  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email & password to receive RS256 JWT' })
  @ApiBody({ type: LoginSwaggerDto })
  @ApiOkResponse({
    description: 'Login successful, returns Bearer JWT',
    type: AuthTokenEnvelopeSwaggerDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed',
    type: ApiErrorSwaggerDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password',
    type: ApiErrorSwaggerDto,
  })
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto,
  ): Promise<AuthTokenResponse> {
    return catchAsync(() => this.authService.login(dto));
  }

  @Public()
  @Post('auth/register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register user in Postgres, increment Redis count, and return JWT',
  })
  @ApiBody({ type: RegisterSwaggerDto })
  @ApiCreatedResponse({
    description: 'Registration successful with JWT',
    type: AuthTokenEnvelopeSwaggerDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed',
    type: ApiErrorSwaggerDto,
  })
  @ApiConflictResponse({
    description: 'Email already exists',
    type: ApiErrorSwaggerDto,
  })
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterDto,
  ): Promise<AuthTokenResponse> {
    return catchAsync(() => this.authService.register(dto));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'user')
  @ApiBearerAuth()
  @Get('auth/me')
  @ApiOperation({ summary: 'Return currently authenticated user profile' })
  @ApiOkResponse({
    description: 'Authenticated user profile',
    type: AuthProfileEnvelopeSwaggerDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid Bearer token',
    type: ApiErrorSwaggerDto,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient role permissions',
    type: ApiErrorSwaggerDto,
  })
  async me(@CurrentUser() user?: JwtUserPayload): Promise<UserResponse> {
    if (!user) {
      throw new UnauthorizedException('User context missing');
    }
    return catchAsync(() => this.authService.getProfile(user));
  }

  @Public()
  @SkipEnvelope()
  @Get('.well-known/jwks.json')
  @ApiOperation({
    summary: 'RS256 JSON Web Key Set for Istio RequestAuthentication',
  })
  @ApiOkResponse({
    description: 'JWKS public keys payload',
    type: JwksResponseSwaggerDto,
  })
  getJwks(): JwksResponse {
    return this.authService.getJwks();
  }
}
