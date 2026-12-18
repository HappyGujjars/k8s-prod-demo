import { Global, Module } from '@nestjs/common';
import { JWT_KEY_SERVICE_TOKEN } from './auth.constants';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtKeyService } from './jwt-key.service';
import { RolesGuard } from './roles.guard';

@Global()
@Module({
  providers: [
    {
      provide: JWT_KEY_SERVICE_TOKEN,
      useClass: JwtKeyService,
    },
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [JWT_KEY_SERVICE_TOKEN, JwtAuthGuard, RolesGuard],
})
export class JwtSupportModule {}
