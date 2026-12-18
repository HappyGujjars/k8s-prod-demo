import type {
  JwksResponse,
  JwtUserPayload,
} from '../../../shared/auth/jwt.types';
import type { UserResponse } from '../../../shared/types/user-contract.types';
import type { LoginDto } from '../dto/login.dto';
import type { RegisterDto } from '../dto/register.dto';

export interface AuthTokenResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: UserResponse;
}

export interface IAuthService {
  login(dto: LoginDto): Promise<AuthTokenResponse>;
  register(dto: RegisterDto): Promise<AuthTokenResponse>;
  getProfile(user: JwtUserPayload): Promise<UserResponse>;
  getJwks(): JwksResponse;
}
