import { Inject, Injectable } from '@nestjs/common';
import { env } from '../../common/env/env';
import { JWT_KEY_SERVICE_TOKEN } from '../../shared/auth/auth.constants';
import type {
  IJwtKeyService,
  JwksResponse,
  JwtUserPayload,
} from '../../shared/auth/jwt.types';
import { BaseService } from '../../shared/base/base.service';
import type { UserResponse } from '../../shared/types/user-contract.types';
import { USER_SERVICE_TOKEN, type IUserService } from '../user/user.module';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type {
  AuthTokenResponse,
  IAuthService,
} from './interfaces/auth.interface';

@Injectable()
export class AuthService
  extends BaseService<IUserService>
  implements IAuthService
{
  constructor(
    @Inject(USER_SERVICE_TOKEN)
    userService: IUserService,
    @Inject(JWT_KEY_SERVICE_TOKEN)
    private readonly jwtKeyService: IJwtKeyService,
  ) {
    super(userService, AuthService.name);
  }

  async login(dto: LoginDto): Promise<AuthTokenResponse> {
    const user = await this.repository.verifyCredentials(
      dto.email,
      dto.password,
    );
    const token = this.issueTokenForUser(user);
    this.logger.log(
      `🟢 User logged in: userId=${user.userId} role=${user.role}`,
    );
    return token;
  }

  async register(dto: RegisterDto): Promise<AuthTokenResponse> {
    const user = await this.repository.createUser({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      role: dto.role,
    });
    const token = this.issueTokenForUser(user);
    this.logger.log(
      `🟢 User registered & issued JWT: userId=${user.userId} role=${user.role}`,
    );
    return token;
  }

  async getProfile(currentUser: JwtUserPayload): Promise<UserResponse> {
    return this.repository.getUserById(currentUser.userId);
  }

  getJwks(): JwksResponse {
    return this.jwtKeyService.getJwks();
  }

  private issueTokenForUser(user: UserResponse): AuthTokenResponse {
    const accessToken = this.jwtKeyService.signAccessToken({
      userId: user.userId,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.JWT_EXPIRES_IN,
      user,
    };
  }
}
