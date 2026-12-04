import { mapStyle } from '@/lib/dto';
import { ok } from '@/lib/http';
import { handleRouteError } from '@/lib/routeUtils';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams.get('q')?.trim();
    const items = await prisma.styleItem.findMany({
      where: {
        active: true,
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
                { tags: { has: q.toLowerCase() } },
              ],
            }
          : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return ok(items.map(mapStyle));
  } catch (error) {
    return handleRouteError(error, 'Could not load styles.');
  }
}
