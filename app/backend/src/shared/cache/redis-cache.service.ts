import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { env } from '../../common/env/env';
import { ICacheService } from './cache.interface';

@Injectable()
export class RedisCacheService implements ICacheService, OnModuleDestroy {
  private readonly logger = new Logger(RedisCacheService.name);
  private readonly client: Redis;

  constructor() {
    this.client = new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      retryStrategy: (times: number): number => Math.min(times * 200, 3000),
    });

    this.client.on('connect', () => {
      this.logger.log(
        `🟢 Connected to Redis at ${env.REDIS_HOST}:${env.REDIS_PORT}`,
      );
    });

    this.client.on('error', (error: Error) => {
      this.logger.error(`🔴 Redis error: ${error.message || String(error)}`);
    });
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(
    key: string,
    value: string | number,
    ttlSeconds?: number,
  ): Promise<void> {
    const serialized = String(value);
    if (ttlSeconds && ttlSeconds > 0) {
      await this.client.set(key, serialized, 'EX', ttlSeconds);
      return;
    }
    await this.client.set(key, serialized);
  }

  async setIfAbsent(key: string, value: string | number): Promise<boolean> {
    const result = await this.client.setnx(key, String(value));
    return result === 1;
  }

  async incr(key: string): Promise<number> {
    const updated = await this.client.incr(key);
    this.logger.debug(`⚪ Redis INCR ${key} -> ${updated}`);
    return updated;
  }

  async decr(key: string): Promise<number> {
    const updated = await this.client.decr(key);
    if (updated < 0) {
      await this.client.set(key, '0');
      this.logger.debug(`⚪ Redis DECR ${key} clamped to 0`);
      return 0;
    }
    this.logger.debug(`⚪ Redis DECR ${key} -> ${updated}`);
    return updated;
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async ping(): Promise<boolean> {
    try {
      const reply = await this.client.ping();
      return reply === 'PONG';
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
