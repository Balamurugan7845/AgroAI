import { cacheStore } from '../config/redis';
import { logger } from '../utils/logger';

export const CACHE_TTL = {
  COMMODITIES: 60 * 60, // 1 hour
  MANDI_PRICES: 30 * 60, // 30 minutes
  GOVERNMENT_SCHEMES: 24 * 60 * 60, // 24 hours
  WEATHER_RECORD: 30 * 60, // 30 minutes
  MARKET_TRENDS: 60 * 60, // 1 hour
};

export class CacheService {
  /**
   * Helper that retrieves from cache or computes and caches the result
   */
  static async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    fetchFn: () => Promise<T>
  ): Promise<T> {
    try {
      const cached = await cacheStore.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch (err: any) {
      logger.debug('[Cache] Failed reading from cache store', { key, error: err.message });
    }

    const fresh = await fetchFn();

    try {
      if (fresh !== undefined && fresh !== null) {
        await cacheStore.set(key, JSON.stringify(fresh), ttlSeconds);
      }
    } catch (err: any) {
      logger.debug('[Cache] Failed writing to cache store', { key, error: err.message });
    }

    return fresh;
  }

  /**
   * Explicitly invalidate government schemes cache when administrative updates occur
   */
  static async invalidateSchemes(): Promise<void> {
    await cacheStore.del('agroai:schemes:all', 'agroai:schemes:categories');
    logger.info('[Cache] Invalidated Government Schemes cache entries');
  }

  /**
   * Explicitly invalidate market prices cache when new Mandi data sync completes
   */
  static async invalidateMarket(): Promise<void> {
    await cacheStore.del('agroai:market:prices', 'agroai:market:commodities', 'agroai:market:trends');
    logger.info('[Cache] Invalidated Market Intelligence cache entries');
  }
}

