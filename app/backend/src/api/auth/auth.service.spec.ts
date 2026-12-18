import { Test, TestingModule } from '@nestjs/testing';
import { JWT_KEY_SERVICE_TOKEN } from '../../shared/auth/auth.constants';
import { JwtKeyService } from '../../shared/auth/jwt-key.service';
import type { IJwtKeyService } from '../../shared/auth/jwt.types';
import type { UserResponse } from '../../shared/types/user-contract.types';
import { USER_SERVICE_TOKEN, type IUserService } from '../user/user.module';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  let jwtKeyService: IJwtKeyService;
  let verifyCredentialsMock: jest.Mock;
  let createUserMock: jest.Mock;

  const sampleUser: UserResponse = {
    userId: 7,
    name: 'Aarav Admin',
    email: 'admin@example.com',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2026-11-28T10:00:00.000Z'),
    updatedAt: new Date('2026-11-28T10:00:00.000Z'),
  };

  beforeEach(async () => {
    verifyCredentialsMock = jest.fn();
    createUserMock = jest.fn();

    const userServiceMock: Partial<IUserService> = {
      verifyCredentials: verifyCredentialsMock,
      createUser: createUserMock,
      getUserById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JWT_KEY_SERVICE_TOKEN, useClass: JwtKeyService },
        { provide: USER_SERVICE_TOKEN, useValue: userServiceMock },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    jwtKeyService = module.get<IJwtKeyService>(JWT_KEY_SERVICE_TOKEN);
  });

  it('issues RS256 JWT on login and verifies against JWKS keypair', async () => {
    verifyCredentialsMock.mockResolvedValue(sampleUser);

    const res = await authService.login({
      email: 'admin@example.com',
      password: 'Password@123',
    });

    expect(res.tokenType).toBe('Bearer');
    expect(res.user.email).toBe('admin@example.com');

    const verified = jwtKeyService.verifyAccessToken(res.accessToken);
    expect(verified.userId).toBe(7);
    expect(verified.role).toBe('admin');

    const jwks = authService.getJwks();
    expect(jwks.keys).toHaveLength(1);
    expect(jwks.keys[0].alg).toBe('RS256');
  });

  it('registers a new user and issues a valid Bearer JWT', async () => {
    createUserMock.mockResolvedValue(sampleUser);

    const res = await authService.register({
      name: 'Aarav Admin',
      email: 'admin@example.com',
      password: 'Password@123',
      role: 'admin',
    });

    expect(res.tokenType).toBe('Bearer');
    expect(res.user.userId).toBe(7);
    expect(createUserMock).toHaveBeenCalledTimes(1);
  });
});
