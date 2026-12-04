import type { Prisma } from '@prisma/client';

/**
 * Prefer prefix match (btree-friendly) for short queries; always include contains
 * so pg_trgm GIN indexes can accelerate ILIKE '%q%' at catalogue scale.
 */
export function furnitureTextSearch(q: string | undefined): Prisma.FurnitureItemWhereInput | undefined {
  const term = q?.trim();
  if (!term) return undefined;
  const mode = 'insensitive' as const;
  if (term.length <= 2 || !/\s/.test(term)) {
    return {
      OR: [
        { name: { startsWith: term, mode } },
        { name: { contains: term, mode } },
        { description: { contains: term, mode } },
      ],
    };
  }
  return {
    OR: [
      { name: { contains: term, mode } },
      { description: { contains: term, mode } },
    ],
  };
}

export function materialTextSearch(q: string | undefined): Prisma.MaterialItemWhereInput | undefined {
  const term = q?.trim();
  if (!term) return undefined;
  const mode = 'insensitive' as const;
  if (term.length <= 2 || !/\s/.test(term)) {
    return {
      OR: [
        { name: { startsWith: term, mode } },
        { name: { contains: term, mode } },
        { description: { contains: term, mode } },
      ],
    };
  }
  return {
    OR: [
      { name: { contains: term, mode } },
      { description: { contains: term, mode } },
    ],
  };
}
