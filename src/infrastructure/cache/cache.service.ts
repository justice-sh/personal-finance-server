import { type Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(CACHE_MANAGER) private cache: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    const result = await this.cache.get<T>(key);

    if (result) {
      this.logger.debug(`Cache get hit for key: ${key}, data: ${JSON.stringify(result)}`);
    } else {
      this.logger.debug(`Cache get miss for key: ${key}`);
    }

    return result;
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<T> {
    if (ttl) ttl = ttl * 1000; // convert to milliseconds
    return this.cache.set(key, value, ttl);
  }

  async delete(key: string): Promise<boolean> {
    return this.cache.del(key);
  }

  async mdelete(keys: string[]): Promise<void> {
    await this.cache.mdel(keys);
  }

  async clear(): Promise<boolean> {
    return this.cache.clear();
  }

  async wrap<T>(key: string, promise: Promise<T> | (() => Promise<T>), ttl?: number): Promise<T> {
    if (ttl) ttl = ttl * 1000; // convert to milliseconds

    const fn = typeof promise === 'function' ? promise : () => promise;

    const result = await this.cache.wrap(key, fn, ttl);

    const state = result ? 'hit' : 'miss';
    this.logger.debug(`Cache-Wrap ${state} for key: ${key}`);

    return result;
  }
}
