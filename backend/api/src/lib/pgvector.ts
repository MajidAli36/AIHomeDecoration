import { createHash, randomUUID } from 'node:crypto';

import { cacheGetJson, cacheSetJson } from '@/lib/cache';
import { prisma } from '@/lib/prisma';
import { CACHE_TTL, cacheKeys } from '@/lib/redis';

export type SimilarHit = {
  entityType: string;
  entityId: string;
  distance: number;
  score: number;
};

/**
 * Deterministic mock embedding for local/dev until a real embedding provider is wired.
 * Produces a unit-ish vector of length `dims` from text content.
 */
export function mockEmbeddingFromText(text: string, dims = 1536): number[] {
  const seed = createHash('sha256').update(text).digest();
  const out = new Array<number>(dims);
  for (let i = 0; i < dims; i += 1) {
    const b = seed[i % seed.length] ?? 0;
    out[i] = ((b / 255) * 2 - 1) * (1 / Math.sqrt(dims));
  }
  return out;
}

function toVectorLiteral(values: number[]) {
  return `[${values.map((v) => Number(v).toFixed(8)).join(',')}]`;
}

export async function upsertEmbedding(input: {
  entityType: string;
  entityId: string;
  content: string;
  model?: string;
  dims?: number;
}) {
  const dims = input.dims ?? 1536;
  const model = input.model ?? 'mock-hash-v1';
  const vector = mockEmbeddingFromText(input.content, dims);
  const literal = toVectorLiteral(vector);

  await prisma.$executeRawUnsafe(
    `
    INSERT INTO embeddings (id, "entityType", "entityId", embedding, model, dims, content, "createdAt", "updatedAt")
    VALUES (
      $1,
      $2,
      $3,
      $4::vector,
      $5,
      $6,
      $7,
      NOW(),
      NOW()
    )
    ON CONFLICT ("entityType", "entityId")
    DO UPDATE SET
      embedding = EXCLUDED.embedding,
      model = EXCLUDED.model,
      dims = EXCLUDED.dims,
      content = EXCLUDED.content,
      "updatedAt" = NOW()
    `,
    randomUUID(),
    input.entityType,
    input.entityId,
    literal,
    model,
    dims,
    input.content,
  );
}

export async function findSimilar(input: {
  entityType: string;
  entityId: string;
  limit?: number;
}): Promise<SimilarHit[]> {
  const limit = Math.min(Math.max(input.limit ?? 8, 1), 30);
  const key = cacheKeys.similar(input.entityType, input.entityId, limit);
  const cached = await cacheGetJson<SimilarHit[]>(key);
  if (cached) return cached;

  const rows = await prisma.$queryRawUnsafe<
    Array<{ entityType: string; entityId: string; distance: number }>
  >(
    `
    SELECT e2."entityType" AS "entityType",
           e2."entityId"   AS "entityId",
           (e2.embedding <=> e1.embedding) AS distance
    FROM embeddings e1
    JOIN embeddings e2
      ON e2."entityType" = e1."entityType"
     AND e2."entityId" <> e1."entityId"
     AND e2.embedding IS NOT NULL
    WHERE e1."entityType" = $1
      AND e1."entityId" = $2
      AND e1.embedding IS NOT NULL
    ORDER BY e2.embedding <=> e1.embedding
    LIMIT $3
    `,
    input.entityType,
    input.entityId,
    limit,
  );

  const hits: SimilarHit[] = rows.map((row) => ({
    entityType: row.entityType,
    entityId: row.entityId,
    distance: Number(row.distance),
    score: Math.max(0, 1 - Number(row.distance)),
  }));

  await cacheSetJson(key, hits, CACHE_TTL.catalogue);
  return hits;
}
