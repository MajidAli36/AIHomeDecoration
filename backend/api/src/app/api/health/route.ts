import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { redisPing } from '@/lib/redis';

async function schemaReady(): Promise<boolean> {
  try {
    // Cheap existence check — fails if bootstrap (db push) never ran.
    const rows = await prisma.$queryRaw<{ ok: number }[]>`
      SELECT 1 AS ok
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name IN ('users', 'furniture_items', 'material_items')
      HAVING COUNT(*) = 3
    `;
    return rows.length > 0;
  } catch (error) {
    console.error('[health] schema', error);
    return false;
  }
}

export async function GET() {
  const started = Date.now();
  let dbOk = false;
  let redisOk = false;
  let tablesOk = false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (error) {
    console.error('[health] db', error);
  }

  if (dbOk) {
    tablesOk = await schemaReady();
  }

  try {
    redisOk = await redisPing();
  } catch (error) {
    console.error('[health] redis', error);
  }

  const ready = dbOk && redisOk && tablesOk;
  const payload = {
    status: ready ? 'ok' : 'degraded',
    service: 'aihomedecoration-api',
    time: new Date().toISOString(),
    latencyMs: Date.now() - started,
    checks: {
      postgres: dbOk ? 'up' : 'down',
      redis: redisOk ? 'up' : 'down',
      schema: tablesOk ? 'ready' : 'missing-run-bootstrap',
      pgvector: 'enabled-via-extension',
    },
  };

  if (!dbOk) {
    return fail('Database unavailable.', 'SERVER', 503);
  }

  // Still return JSON body so ops can see which check failed.
  if (!tablesOk) {
    return ok(payload, { status: 503 });
  }

  return ok(payload);
}
