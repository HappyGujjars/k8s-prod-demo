import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { USER_ROLES } from '../../../shared/types/user-contract.types';

export class AuthUserSwaggerDto {
  @ApiProperty({ example: 1 })
  userId!: number;

  @ApiProperty({ example: 'Aarav Sharma' })
  name!: string;

  @ApiProperty({ example: 'aarav@example.com' })
  email!: string;

  @ApiProperty({ enum: USER_ROLES, example: 'admin' })
  role!: 'admin' | 'user';

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-11-28T17:20:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-11-28T17:20:00.000Z' })
  updatedAt!: Date;
}

export class AuthTokenResponseSwaggerDto {
  @ApiProperty({
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ims4d2l0aHdoeS1rZXktMSJ9...',
  })
  accessToken!: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType!: 'Bearer';

  @ApiProperty({ example: '1h' })
  expiresIn!: string;

  @ApiProperty({ type: AuthUserSwaggerDto })
  user!: AuthUserSwaggerDto;
}

export class AuthTokenEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: AuthTokenResponseSwaggerDto })
  data!: AuthTokenResponseSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}

export class AuthProfileEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: AuthUserSwaggerDto })
  data!: AuthUserSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}

export class JwkPublicKeySwaggerDto {
  @ApiProperty({ example: 'RSA' })
  kty!: string;

  @ApiPropertyOptional({ example: '0vx7agoebGcQSuuPiLJXZptN...' })
  n?: string;

  @ApiPropertyOptional({ example: 'AQAB' })
  e?: string;

  @ApiProperty({ example: 'k8withwhy-key-1' })
  kid!: string;

  @ApiProperty({ example: 'sig' })
  use!: 'sig';

  @ApiProperty({ example: 'RS256' })
  alg!: 'RS256';
}

export class JwksResponseSwaggerDto {
  @ApiProperty({ type: [JwkPublicKeySwaggerDto] })
  keys!: JwkPublicKeySwaggerDto[];
}
