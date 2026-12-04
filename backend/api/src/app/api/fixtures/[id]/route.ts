import { mapFixture } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const item = await prisma.fixtureItem.findFirst({ where: { id, active: true } });
    if (!item) return fail('Fixture not found.', 'NOT_FOUND', 404);
    return ok(mapFixture(item));
  } catch (error) {
    return handleRouteError(error, 'Could not load fixture.');
  }
}
