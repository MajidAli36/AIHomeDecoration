import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { redisPing } from '@/lib/redis';

export async function GET() {
  const started = Date.now();
  let dbOk = false;
  let redisOk = false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (error) {
    console.error('[health] db', error);
  }

  try {
    redisOk = await redisPing();
  } catch (error) {
    console.error('[health] redis', error);
  }

  const payload = {
    status: dbOk && redisOk ? 'ok' : 'degraded',
    service: 'aihomedecoration-api',
    time: new Date().toISOString(),
    latencyMs: Date.now() - started,
    checks: {
      postgres: dbOk ? 'up' : 'down',
      redis: redisOk ? 'up' : 'down',
      pgvector: 'enabled-via-extension',
    },
  };

  if (!dbOk) {
    return fail('Database unavailable.', 'SERVER', 503);
  }

  return ok(payload);
}
