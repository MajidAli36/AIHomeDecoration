import { mapFixture } from '@/lib/dto';
import { ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

export async function GET(req: Request) {
  try {
    const category = new URL(req.url).searchParams.get('category')?.trim();
    const items = await prisma.fixtureItem.findMany({
      where: {
        active: true,
        ...(category && category !== 'all' ? { category } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return ok(items.map(mapFixture));
  } catch (error) {
    return handleRouteError(error, 'Could not load fixtures.');
  }
}
