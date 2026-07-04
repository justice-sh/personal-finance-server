import { getCacheStore } from './stores';
import { CacheableMemory } from 'cacheable';
import { CacheService } from './cache.service';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@/config/config.service';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      useFactory: async (configService: ConfigService) => {
        const config = configService.get((env) => env);

        const memoryStore = new CacheableMemory({ ttl: 1000 * config.CACHE_TTL_IN_SECONDS, lruSize: 5000 });

        const stores: any[] = [memoryStore];

        const additionalStore = getCacheStore();
        if (additionalStore) stores.push(additionalStore);

        return { stores };
      },
      inject: [ConfigService],
    }),
  ],
  // imports: [NestCacheModule.register({ ttl: 1000 * 60 * 30 })], // Cache TTL set to 30 minutes
  exports: [NestCacheModule, CacheService],
  providers: [CacheService],
})
export class CacheModule {}
