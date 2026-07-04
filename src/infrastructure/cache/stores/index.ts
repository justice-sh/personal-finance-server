import KeyvRedis from '@keyv/redis';
import { CacheStores } from '../enum';
import { AppConfig } from '@/config/config.service';

export function getCacheStore() {
  switch (AppConfig.CACHE_STORE) {
    case CacheStores.REDIS:
      return new KeyvRedis(AppConfig.REDIS_CACHE_URL);

    case CacheStores.MEMORY:
      return undefined; // Default in-memory store

    default:
      throw new Error(`Unsupported cache store: ${AppConfig.CACHE_STORE satisfies never}`);
  }
}
