import { mapGuide } from '@/lib/dto';
import { ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

export async function GET() {
  try {
    const items = await prisma.guideItem.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    });
    return ok(items.map(mapGuide));
  } catch (error) {
    return handleRouteError(error, 'Could not load guides.');
  }
}
