import { cacheDel, cacheGetJson, cacheSetJson } from '@/lib/cache';
import { prisma } from '@/lib/prisma';
import { CACHE_TTL, cacheKeys } from '@/lib/redis';

export type CountryRatePayload = {
  countryCode: string;
  countryLabel: string;
  currency: string;
  lastUpdated: string;
  source: string;
  sourceNote: string | null;
  scopeLabels: unknown;
  quantityLabels: unknown;
  rates: Array<{
    id: string;
    name: string;
    category: string;
    unit: string;
    economy: number;
    standard: number;
    premium: number;
    lastUpdated: string;
    source: string;
  }>;
};

export async function getCountryRateBook(countryCode: string): Promise<CountryRatePayload | null> {
  const code = countryCode.toUpperCase();
  const key = cacheKeys.rates(code);
  const cached = await cacheGetJson<CountryRatePayload>(key);
  if (cached) return cached;

  const book = await prisma.countryRateBook.findUnique({
    where: { countryCode: code },
    include: {
      lines: {
        orderBy: { rateId: 'asc' },
        select: {
          rateId: true,
          name: true,
          category: true,
          unit: true,
          economy: true,
          standard: true,
          premium: true,
          lastUpdated: true,
          source: true,
        },
      },
    },
  });

  if (!book) return null;

  const payload: CountryRatePayload = {
    countryCode: book.countryCode,
    countryLabel: book.countryLabel,
    currency: book.currency,
    lastUpdated: book.lastUpdated.toISOString(),
    source: book.source,
    sourceNote: book.sourceNote,
    scopeLabels: book.scopeLabels,
    quantityLabels: book.quantityLabels,
    rates: book.lines.map((line) => ({
      id: line.rateId,
      name: line.name,
      category: line.category,
      unit: line.unit,
      economy: line.economy,
      standard: line.standard,
      premium: line.premium,
      lastUpdated: line.lastUpdated.toISOString(),
      source: line.source,
    })),
  };

  await cacheSetJson(key, payload, CACHE_TTL.rates);
  return payload;
}

export async function invalidateRateCache(countryCode?: string) {
  if (countryCode) {
    await cacheDel(cacheKeys.rates(countryCode));
    return;
  }
  const books = await prisma.countryRateBook.findMany({
    select: { countryCode: true },
  });
  await cacheDel(...books.map((b) => cacheKeys.rates(b.countryCode)));
}
