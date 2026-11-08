import Redis from 'ioredis';
import { config } from './env';
import { logger } from '../utils/logger';

class InMemoryCache {
  private store = new Map<string, { value: string; expiresAt?: number }>();

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && item.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, mode?: string, duration?: number): Promise<'OK'> {
    let expiresAt: number | undefined;
    if (mode === 'EX' && typeof duration === 'number') {
      expiresAt = Date.now() + duration * 1000;
    } else if (mode === 'PX' && typeof duration === 'number') {
      expiresAt = Date.now() + duration;
    }
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }

  async del(...keys: string[]): Promise<number> {
    let count = 0;
    for (const k of keys) {
      if (this.store.delete(k)) count++;
    }
    return count;
  }

  async incr(key: string): Promise<number> {
    const current = await this.get(key);
    const num = current ? parseInt(current, 10) + 1 : 1;
    const item = this.store.get(key);
    this.store.set(key, { value: String(num), expiresAt: item?.expiresAt });
    return num;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const item = this.store.get(key);
    if (!item) return 0;
    item.expiresAt = Date.now() + seconds * 1000;
    return 1;
  }

  async ping(): Promise<string> {
    return 'PONG';
  }

  clear(): void {
    this.store.clear();
  }
}

let redisClient: Redis | null = null;
let isRedisAvailable = false;
const inMemoryCache = new InMemoryCache();

if (config.REDIS_URL) {
  try {
    redisClient = new Redis(config.REDIS_URL, {
      maxRetriesPerRequest: 2,
      connectTimeout: 3000,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 3) {
          logger.warn('[Redis] Connection retries exceeded, falling back to in-memory store');
          return null;
        }
        return Math.min(times * 100, 2000);
      },
    });

    redisClient.connect().then(() => {
      isRedisAvailable = true;
      logger.info('[Redis] Successfully connected to distributed cache instance');
    }).catch((err) => {
      logger.warn('[Redis] Connection failed, using in-memory resilient fallback', { error: err.message });
      isRedisAvailable = false;
    });

    redisClient.on('error', (err) => {
      isRedisAvailable = false;
      logger.warn('[Redis] Error encountered, using in-memory cache', { error: err.message });
    });

    redisClient.on('ready', () => {
      isRedisAvailable = true;
    });
  } catch (err: any) {
    logger.warn('[Redis] Failed to initialize client, using in-memory store', { error: err.message });
  }
} else {
  logger.info('[Cache] REDIS_URL not set. Running in-memory cache and rate limiter store.');
}

export const cacheStore = {
  isDistributed(): boolean {
    return isRedisAvailable && redisClient !== null;
  },

  async get(key: string): Promise<string | null> {
    try {
      if (isRedisAvailable && redisClient) {
        return await redisClient.get(key);
      }
    } catch {
      isRedisAvailable = false;
    }
    return inMemoryCache.get(key);
  },

  async set(key: string, value: string, ttlSeconds?: number): Promise<'OK'> {
    try {
      if (isRedisAvailable && redisClient) {
        if (ttlSeconds) {
          return await redisClient.set(key, value, 'EX', ttlSeconds);
        }
        return await redisClient.set(key, value);
      }
    } catch {
      isRedisAvailable = false;
    }
    return inMemoryCache.set(key, value, ttlSeconds ? 'EX' : undefined, ttlSeconds);
  },

  async del(...keys: string[]): Promise<number> {
    try {
      if (isRedisAvailable && redisClient && keys.length > 0) {
        return await redisClient.del(...keys);
      }
    } catch {
      isRedisAvailable = false;
    }
    return inMemoryCache.del(...keys);
  },

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    try {
      if (isRedisAvailable && redisClient) {
        const val = await redisClient.incr(key);
        if (val === 1 && ttlSeconds) {
          await redisClient.expire(key, ttlSeconds);
        }
        return val;
      }
    } catch {
      isRedisAvailable = false;
    }
    const val = await inMemoryCache.incr(key);
    if (val === 1 && ttlSeconds) {
      await inMemoryCache.expire(key, ttlSeconds);
    }
    return val;
  },

  async ping(): Promise<string> {
    if (isRedisAvailable && redisClient) {
      return redisClient.ping();
    }
    return inMemoryCache.ping();
  },

  async disconnect(): Promise<void> {
    if (redisClient) {
      await redisClient.quit().catch(() => null);
    }
  },
};

