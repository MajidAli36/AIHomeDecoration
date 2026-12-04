import { cacheGetJson, cacheSetJson } from '@/lib/cache';
import { furnitureTextSearch } from '@/lib/catalogueSearch';
import { fail, ok } from '@/lib/http';
import { parseCursor, parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';
import { CACHE_TTL, cacheKeys } from '@/lib/redis';

type FurnitureDto = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  currency: string;
  imageUri: string | null;
  widthCm: number | null;
  heightCm: number | null;
  depthCm: number | null;
  styleTags: string[];
  countryCode: string;
  isFavourite: boolean;
};

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const countryCode = url.searchParams.get('countryCode')?.toUpperCase() || undefined;
    const category = url.searchParams.get('category') || undefined;
    const q = url.searchParams.get('q')?.trim() || undefined;
    const limit = parseLimit(url.searchParams.get('limit'), 50, 100);
    const cursor = parseCursor(url.searchParams.get('cursor'));
    const search = furnitureTextSearch(q);

    // Hot path: unfiltered catalogue list is Redis-cached.
    const canCache = !category && !q && !cursor;
    const cacheKey = canCache ? cacheKeys.furniture(countryCode) : null;
    if (cacheKey) {
      const cached = await cacheGetJson<FurnitureDto[]>(cacheKey);
      if (cached) return ok(cached.slice(0, limit));
    }

    const items = await prisma.furnitureItem.findMany({
      where: {
        active: true,
        ...(countryCode ? { countryCode } : {}),
        ...(category ? { category } : {}),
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
        imageUri: true,
        widthCm: true,
        heightCm: true,
        depthCm: true,
        styleTags: true,
        countryCode: true,
      },
    });

    const mapped: FurnitureDto[] = items.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.pricePkr,
      currency: 'PKR',
      imageUri: item.imageUri,
      widthCm: item.widthCm,
      heightCm: item.heightCm,
      depthCm: item.depthCm,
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
        'Furniture table missing. Run DB bootstrap on the server.',
        'SERVER',
        503,
      );
    }
    return fail('Could not load furniture.', 'SERVER', 500);
  }
}
