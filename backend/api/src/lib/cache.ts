import { getRedis } from '@/lib/redis';

export async function cacheGetJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await getRedis().get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSetJson(key: string, value: unknown, ttlSeconds: number) {
  try {
    const payload = JSON.stringify(value);
    if (ttlSeconds > 0) {
      await getRedis().set(key, payload, 'EX', ttlSeconds);
    } else {
      await getRedis().set(key, payload);
    }
  } catch (error) {
    console.error('[cache] set failed', key, error);
  }
}

export async function cacheDel(...keys: string[]) {
  if (!keys.length) return;
  try {
    await getRedis().del(...keys);
  } catch (error) {
    console.error('[cache] del failed', keys, error);
  }
}

export async function cacheDelPattern(pattern: string) {
  const redis = getRedis();
  try {
    let cursor = '0';
    do {
      const [next, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = next;
      if (keys.length) await redis.del(...keys);
    } while (cursor !== '0');
  } catch (error) {
    console.error('[cache] scan/del failed', pattern, error);
  }
}
