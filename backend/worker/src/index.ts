import { PrismaClient } from '@prisma/client';
import { Worker } from 'bullmq';
import { createHash, randomUUID } from 'node:crypto';
import IORedis from 'ioredis';

const prisma = new PrismaClient();
const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const aiUrl = process.env.AI_SERVICE_URL ?? 'http://localhost:8000';

const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  retryStrategy(times) {
    return Math.min(times * 200, 5000);
  },
});

function mockEmbeddingFromText(text: string, dims = 1536): number[] {
  const seed = createHash('sha256').update(text).digest();
  const out = new Array<number>(dims);
  for (let i = 0; i < dims; i += 1) {
    const b = seed[i % seed.length] ?? 0;
    out[i] = ((b / 255) * 2 - 1) * (1 / Math.sqrt(dims));
  }
  return out;
}

async function upsertEmbedding(entityType: string, entityId: string, content: string) {
  const dims = 1536;
  const literal = `[${mockEmbeddingFromText(content, dims)
    .map((v) => v.toFixed(8))
    .join(',')}]`;
  await prisma.$executeRawUnsafe(
    `
    INSERT INTO embeddings (id, "entityType", "entityId", embedding, model, dims, content, "createdAt", "updatedAt")
    VALUES ($1, $2, $3, $4::vector, $5, $6, $7, NOW(), NOW())
    ON CONFLICT ("entityType", "entityId")
    DO UPDATE SET
      embedding = EXCLUDED.embedding,
      model = EXCLUDED.model,
      dims = EXCLUDED.dims,
      content = EXCLUDED.content,
      "updatedAt" = NOW()
    `,
    randomUUID(),
    entityType,
    entityId,
    literal,
    'mock-hash-v1',
    dims,
    content,
  );
}

async function invalidateRateCache(countryCode?: string | null) {
  if (countryCode) {
    await connection.del(`ahd:rates:v1:${countryCode.toUpperCase()}`);
    return;
  }
  const keys = await connection.keys('ahd:rates:v1:*');
  if (keys.length) await connection.del(...keys);
}

console.log('[worker] listening on design-jobs, rate-jobs, embedding-jobs…');

const designWorker = new Worker(
  'design-jobs',
  async (job) => {
    const jobId = String(job.data.jobId);
    console.log('[worker:design] processing', jobId);

    const aiJob = await prisma.aiJob.findUnique({ where: { id: jobId } });
    if (!aiJob) throw new Error(`AiJob ${jobId} not found`);

    await prisma.aiJob.update({
      where: { id: jobId },
      data: { status: 'processing' },
    });

    try {
      const response = await fetch(`${aiUrl}/v1/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, input: aiJob.inputJson }),
      });
      if (!response.ok) throw new Error(`AI service HTTP ${response.status}`);

      const result = (await response.json()) as { resultUrl: string; isMock?: boolean };
      const input = (aiJob.inputJson as { styleId?: string; projectId?: string }) ?? {};

      const design = await prisma.$transaction(async (tx) => {
        const created = await tx.design.create({
          data: {
            userId: aiJob.userId,
            roomId: aiJob.roomId,
            projectId: typeof input.projectId === 'string' ? input.projectId : null,
            status: 'ready',
            resultUrl: result.resultUrl,
            inputJson: aiJob.inputJson ?? {},
            saved: false,
            styleId: typeof input.styleId === 'string' ? input.styleId : null,
          },
        });
        await tx.aiJob.update({
          where: { id: jobId },
          data: {
            status: 'done',
            resultUrl: result.resultUrl,
            designId: created.id,
            errorMessage: null,
          },
        });
        return created;
      });

      await upsertEmbedding(
        'design',
        design.id,
        `design ${design.styleId ?? ''} ${JSON.stringify(design.inputJson ?? {})}`,
      );

      return { ...result, designId: design.id };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI failed';
      await prisma.aiJob.update({
        where: { id: jobId },
        data: { status: 'failed', errorMessage: message },
      });
      throw error;
    }
  },
  { connection },
);

const rateWorker = new Worker(
  'rate-jobs',
  async (job) => {
    const countryCode = (job.data.countryCode as string | null) ?? null;
    console.log('[worker:rates] refresh', countryCode ?? 'ALL');

    // Soft refresh: bump lastUpdated so API cache TTL reloads next miss.
    await prisma.countryRateBook.updateMany({
      where: countryCode ? { countryCode } : undefined,
      data: { lastUpdated: new Date() },
    });
    await invalidateRateCache(countryCode);
    await connection.del('ahd:furniture:v1:ALL', 'ahd:materials:v1:ALL');
    return { refreshed: true, countryCode };
  },
  { connection },
);

const embeddingWorker = new Worker(
  'embedding-jobs',
  async (job) => {
    const { entityType, entityId, content } = job.data as {
      entityType: string;
      entityId: string;
      content: string;
    };
    console.log('[worker:embed]', entityType, entityId);
    await upsertEmbedding(entityType, entityId, content);
    const similarKeys = await connection.keys(`ahd:similar:v1:${entityType}:*`);
    if (similarKeys.length) await connection.del(...similarKeys);
    return { ok: true };
  },
  { connection },
);

for (const worker of [designWorker, rateWorker, embeddingWorker]) {
  worker.on('failed', (job, err) => {
    console.error(`[worker] failed ${job?.queueName}`, job?.id, err.message);
  });
}

async function shutdown() {
  await Promise.all([designWorker.close(), rateWorker.close(), embeddingWorker.close()]);
  await prisma.$disconnect();
  connection.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
