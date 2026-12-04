import { cacheGetJson, cacheSetJson } from '@/lib/cache';
import { materialTextSearch } from '@/lib/catalogueSearch';
import { fail, ok } from '@/lib/http';
import { parseCursor, parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';
import { CACHE_TTL, cacheKeys } from '@/lib/redis';

type MaterialDto = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  unit: string;
  currency: string;
  imageUri: string | null;
  surface: string | null;
  styleTags: string[];
  countryCode: string;
  isFavourite: boolean;
};

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const countryCode = url.searchParams.get('countryCode')?.toUpperCase() || undefined;
    const category = url.searchParams.get('category') || undefined;
    const surface = url.searchParams.get('surface') || undefined;
    const q = url.searchParams.get('q')?.trim() || undefined;
    const limit = parseLimit(url.searchParams.get('limit'), 50, 100);
    const cursor = parseCursor(url.searchParams.get('cursor'));
    const search = materialTextSearch(q);

    const canCache = !category && !surface && !q && !cursor;
    const cacheKey = canCache ? cacheKeys.materials(countryCode) : null;
    if (cacheKey) {
      const cached = await cacheGetJson<MaterialDto[]>(cacheKey);
      if (cached) return ok(cached.slice(0, limit));
    }

    const items = await prisma.materialItem.findMany({
      where: {
        active: true,
        ...(countryCode ? { countryCode } : {}),
        ...(category ? { category } : {}),
        ...(surface ? { surface } : {}),
        ...(search ?? {}),
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: limit,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        pricePkr: true,
        unit: true,
        imageUri: true,
        surface: true,
        styleTags: true,
        countryCode: true,
      },
    });

    const mapped: MaterialDto[] = items.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.pricePkr,
      unit: item.unit,
      currency: 'PKR',
      imageUri: item.imageUri,
      surface: item.surface,
      styleTags: item.styleTags,
      countryCode: item.countryCode,
      isFavourite: false,
    }));

    if (cacheKey) {
      await cacheSetJson(cacheKey, mapped, CACHE_TTL.catalogue);
    }

    return ok(mapped);
  } catch (error) {
    console.error(error);
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    if (code === 'P2021' || code === 'P2022') {
      return fail(
        'Materials table missing. Run DB bootstrap on the server.',
        'SERVER',
        503,
      );
    }
    return fail('Could not load materials.', 'SERVER', 500);
  }
}
