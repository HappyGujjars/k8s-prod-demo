import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  type JsonWebKey,
} from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../common/env/env';
import {
  JwtUserPayloadSchema,
  type IJwtKeyService,
  type JwkPublicKey,
  type JwksResponse,
  type JwtUserClaims,
  type JwtUserPayload,
} from './jwt.types';

interface KeyMaterial {
  privateKeyPem: string;
  publicKeyPem: string;
  publicJwk: JwkPublicKey;
}

@Injectable()
export class JwtKeyService implements IJwtKeyService {
  private readonly logger = new Logger(JwtKeyService.name);
  private readonly privateKeyPem: string;
  private readonly publicKeyPem: string;
  private readonly publicJwk: JwkPublicKey;

  constructor() {
    const material = env.JWT_PRIVATE_KEY
      ? this.loadKeyPairFromEnv(env.JWT_PRIVATE_KEY)
      : this.generateEphemeralKeyPair();

    this.privateKeyPem = material.privateKeyPem;
    this.publicKeyPem = material.publicKeyPem;
    this.publicJwk = material.publicJwk;
  }

  signAccessToken(claims: JwtUserClaims): string {
    const options: SignOptions = {
      algorithm: 'RS256',
      issuer: env.JWT_ISSUER,
      subject: String(claims.userId),
      keyid: env.JWT_KEY_ID,
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    };

    return jwt.sign(
      {
        userId: claims.userId,
        email: claims.email,
        name: claims.name,
        role: claims.role,
      },
      this.privateKeyPem,
      options,
    );
  }

  verifyAccessToken(token: string): JwtUserPayload {
    try {
      const decoded = jwt.verify(token, this.publicKeyPem, {
        algorithms: ['RS256'],
        issuer: env.JWT_ISSUER,
      });

      const parsed = JwtUserPayloadSchema.safeParse(decoded);
      if (!parsed.success) {
        throw new UnauthorizedException('Invalid JWT payload claims');
      }

      return parsed.data;
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException(
        err instanceof Error ? err.message : 'Invalid or expired JWT token',
      );
    }
  }

  getJwks(): JwksResponse {
    return { keys: [this.publicJwk] };
  }

  private loadKeyPairFromEnv(rawPem: string): KeyMaterial {
    const normalized = rawPem.replace(/\\n/g, '\n');
    const privateKeyObj = createPrivateKey(normalized);
    const publicKeyObj = createPublicKey(privateKeyObj);
    const publicKeyPem = publicKeyObj
      .export({ type: 'spki', format: 'pem' })
      .toString();
    const publicJwk = this.buildPublicJwk(
      publicKeyObj.export({ format: 'jwk' }),
    );

    this.logger.log('🟢 Loaded RS256 JWT keypair from environment');
    return { privateKeyPem: normalized, publicKeyPem, publicJwk };
  }

  private generateEphemeralKeyPair(): KeyMaterial {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const jwk = createPublicKey(publicKey).export({ format: 'jwk' });
    const publicJwk = this.buildPublicJwk(jwk);

    this.logger.log(
      `🟢 Generated RS256 JWT keypair (kid: ${env.JWT_KEY_ID}, iss: ${env.JWT_ISSUER})`,
    );
    return { privateKeyPem: privateKey, publicKeyPem: publicKey, publicJwk };
  }

  private buildPublicJwk(jwk: JsonWebKey): JwkPublicKey {
    return {
      kty: jwk.kty ?? 'RSA',
      n: jwk.n,
      e: jwk.e,
      kid: env.JWT_KEY_ID,
      use: 'sig',
      alg: 'RS256',
    };
  }
}
