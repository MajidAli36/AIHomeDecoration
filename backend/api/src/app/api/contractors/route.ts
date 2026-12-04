import { mapContractor } from '@/lib/dto';
import { ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const cityId = params.get('cityId')?.trim() || undefined;
    const category = params.get('category')?.trim() || undefined;
    const q = params.get('q')?.trim() || params.get('query')?.trim() || undefined;

    const items = await prisma.contractorListing.findMany({
      where: {
        active: true,
        ...(cityId ? { cityId } : {}),
        ...(category ? { category } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { cityLabel: { contains: q, mode: 'insensitive' } },
                { category: { contains: q, mode: 'insensitive' } },
                { about: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ rating: 'desc' }, { name: 'asc' }],
    });
    return ok(items.map(mapContractor));
  } catch (error) {
    return handleRouteError(error, 'Could not load contractors.');
  }
}
