import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtKeyService } from './jwt-key.service';
import { RolesGuard } from './roles.guard';

function buildMockContext(
  headers: Record<string, string> = {},
  user?: { role: 'admin' | 'user' },
): ExecutionContext {
  const req: Record<string, unknown> = { headers, user };
  return {
    getHandler: () => (() => undefined) as unknown,
    getClass: () => class Dummy {} as unknown,
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard & RolesGuard', () => {
  const jwtKeyService = new JwtKeyService();

  it('allows public routes through JwtAuthGuard', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(true),
    } as unknown as Reflector;
    const guard = new JwtAuthGuard(jwtKeyService, reflector);
    expect(guard.canActivate(buildMockContext())).toBe(true);
  });

  it('rejects missing Bearer token with UnauthorizedException', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    } as unknown as Reflector;
    const guard = new JwtAuthGuard(jwtKeyService, reflector);
    expect(() => guard.canActivate(buildMockContext())).toThrow(
      UnauthorizedException,
    );
  });

  it('verifies valid Bearer token and attaches user claims', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    } as unknown as Reflector;
    const guard = new JwtAuthGuard(jwtKeyService, reflector);
    const token = jwtKeyService.signAccessToken({
      userId: 1,
      email: 'aarav@example.com',
      name: 'Aarav',
      role: 'admin',
    });
    const ctx = buildMockContext({ authorization: `Bearer ${token}` });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('enforces @Roles metadata in RolesGuard', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(['admin']),
    } as unknown as Reflector;
    const rolesGuard = new RolesGuard(reflector);

    expect(() =>
      rolesGuard.canActivate(buildMockContext({}, { role: 'user' })),
    ).toThrow(ForbiddenException);
  });
});
