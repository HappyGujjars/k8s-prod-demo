import { Logger, NotFoundException } from '@nestjs/common';
import { PaginationMeta } from '../../common/interceptors/response.interceptor';
import {
  buildPaginationMeta,
  PaginationQuery,
} from '../../common/pagination/pagination.schema';
import type { ICacheService } from '../cache/cache.interface';

export abstract class BaseService<TRepository> {
  protected readonly logger: Logger;

  constructor(
    protected readonly repository: TRepository,
    context: string,
    protected readonly cacheService?: ICacheService,
  ) {
    this.logger = new Logger(context);
  }

  protected createPaginationMeta(
    query: PaginationQuery,
    total: number,
  ): PaginationMeta {
    return buildPaginationMeta(query.page, query.limit, total);
  }

  protected ensureExists<T>(entity: T | null | undefined, label: string): T {
    if (entity === null || entity === undefined) {
      this.logger.warn(`🟡 ${label} not found`);
      throw new NotFoundException(`${label} not found`);
    }
    return entity;
  }

  protected async getCachedValue(key: string): Promise<string | null> {
    if (!this.cacheService) {
      return null;
    }
    return this.cacheService.get(key);
  }

  protected async setCachedValue(
    key: string,
    value: string | number,
    ttlSeconds?: number,
  ): Promise<void> {
    if (!this.cacheService) {
      return;
    }
    await this.cacheService.set(key, value, ttlSeconds);
  }
}
