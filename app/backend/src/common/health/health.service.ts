import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { CACHE_SERVICE_TOKEN } from '../../shared/cache/cache.constants';
import type { ICacheService } from '../../shared/cache/cache.interface';
import type {
  DependencyStatus,
  HealthStatus,
  IHealthService,
} from './health.interface';

@Injectable()
export class HealthService implements IHealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    @InjectConnection() private readonly sequelize: Sequelize,
    @Inject(CACHE_SERVICE_TOKEN) private readonly cacheService: ICacheService,
  ) {}

  async checkReadiness(): Promise<HealthStatus> {
    const [postgres, redisUp] = await Promise.all([
      this.checkPostgres(),
      this.cacheService.ping(),
    ]);
    const redis: DependencyStatus = redisUp ? 'up' : 'down';
    const status = postgres === 'up' && redis === 'up' ? 'ok' : 'degraded';

    if (status === 'degraded') {
      this.logger.warn(
        `🟡 Health check degraded: postgres=${postgres} redis=${redis}`,
      );
    }

    return { status, postgres, redis };
  }

  private async checkPostgres(): Promise<DependencyStatus> {
    try {
      await this.sequelize.authenticate();
      return 'up';
    } catch {
      return 'down';
    }
  }
}
