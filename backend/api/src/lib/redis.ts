import IORedis, { type RedisOptions } from 'ioredis';

const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';

const baseOptions: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: false,
  connectTimeout: 10_000,
  retryStrategy(times) {
    // Cap backoff at 5s so workers recover cleanly after Redis restarts.
    return Math.min(times * 200, 5000);
  },
};

declare global {
  // eslint-disable-next-line no-var
  var __ahdRedis: IORedis | undefined;
  // eslint-disable-next-line no-var
  var __ahdRedisSub: IORedis | undefined;
}

function createClient(label: string) {
  const client = new IORedis(redisUrl, baseOptions);
  client.on('error', (err) => {
    console.error(`[redis:${label}]`, err.message);
  });
  return client;
}

/** Shared Redis connection for cache + BullMQ producers. */
export function getRedis(): IORedis {
  if (!globalThis.__ahdRedis) {
    globalThis.__ahdRedis = createClient('main');
  }
  return globalThis.__ahdRedis;
}

/** BullMQ recommends a dedicated connection for blocking commands. */
export function getRedisSubscriber(): IORedis {
  if (!globalThis.__ahdRedisSub) {
    globalThis.__ahdRedisSub = createClient('sub');
  }
  return globalThis.__ahdRedisSub;
}

export async function redisPing(): Promise<boolean> {
  try {
    const pong = await getRedis().ping();
    return pong === 'PONG';
  } catch {
    return false;
  }
}

export const CACHE_TTL = {
  rates: Number(process.env.CACHE_TTL_RATES ?? 3600),
  catalogue: Number(process.env.CACHE_TTL_CATALOGUE ?? 600),
  health: 15,
} as const;

export const cacheKeys = {
  rates: (countryCode: string) => `ahd:rates:v1:${countryCode.toUpperCase()}`,
  furniture: (countryCode?: string) =>
    `ahd:furniture:v1:${(countryCode ?? 'ALL').toUpperCase()}`,
  materials: (countryCode?: string) =>
    `ahd:materials:v1:${(countryCode ?? 'ALL').toUpperCase()}`,
  similar: (entityType: string, entityId: string, limit: number) =>
    `ahd:similar:v1:${entityType}:${entityId}:${limit}`,
} as const;
