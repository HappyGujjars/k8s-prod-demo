import { Global, Module } from '@nestjs/common';
import { CACHE_SERVICE_TOKEN } from './cache.constants';
import { RedisCacheService } from './redis-cache.service';

@Global()
@Module({
  providers: [
    {
      provide: CACHE_SERVICE_TOKEN,
      useClass: RedisCacheService,
    },
  ],
  exports: [CACHE_SERVICE_TOKEN],
})
export class CacheModule {}
