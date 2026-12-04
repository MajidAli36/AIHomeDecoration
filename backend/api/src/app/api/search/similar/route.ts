import { z } from 'zod';

import { fail, ok } from '@/lib/http';
import { findSimilar } from '@/lib/pgvector';
import { parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';

const querySchema = z.object({
  entityType: z.enum(['furniture', 'material', 'style', 'design']),
  entityId: z.string().min(1),
  limit: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const parsed = querySchema.parse({
      entityType: url.searchParams.get('entityType'),
      entityId: url.searchParams.get('entityId'),
      limit: url.searchParams.get('limit') ?? undefined,
    });

    const hits = await findSimilar({
      entityType: parsed.entityType,
      entityId: parsed.entityId,
      limit: parseLimit(parsed.limit ?? null, 8, 30),
    });

    if (!hits.length) {
      return ok({ items: [], note: 'No embeddings yet — seed or run embedding-jobs worker.' });
    }

    if (parsed.entityType === 'furniture') {
      const ids = hits.map((h) => h.entityId);
      const rows = await prisma.furnitureItem.findMany({
        where: { id: { in: ids }, active: true },
        select: {
          id: true,
          name: true,
          category: true,
          pricePkr: true,
          imageUri: true,
          styleTags: true,
          countryCode: true,
        },
      });
      const byId = new Map(rows.map((r) => [r.id, r]));
      return ok({
        items: hits
          .map((h) => {
            const row = byId.get(h.entityId);
            if (!row) return null;
            return { ...row, price: row.pricePkr, currency: 'PKR', score: h.score, distance: h.distance };
          })
          .filter(Boolean),
      });
    }

    if (parsed.entityType === 'material') {
      const ids = hits.map((h) => h.entityId);
      const rows = await prisma.materialItem.findMany({
        where: { id: { in: ids }, active: true },
        select: {
          id: true,
          name: true,
          category: true,
          pricePkr: true,
          unit: true,
          imageUri: true,
          surface: true,
          styleTags: true,
          countryCode: true,
        },
      });
      const byId = new Map(rows.map((r) => [r.id, r]));
      return ok({
        items: hits
          .map((h) => {
            const row = byId.get(h.entityId);
            if (!row) return null;
            return { ...row, price: row.pricePkr, currency: 'PKR', score: h.score, distance: h.distance };
          })
          .filter(Boolean),
      });
    }

    return ok({ items: hits });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('entityType and entityId are required.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Similarity search failed.', 'SERVER', 500);
  }
}
