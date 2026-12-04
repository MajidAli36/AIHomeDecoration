import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { designListSelect } from '@/lib/mappers';
import { parseCursor, parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id: roomId } = await ctx.params;

  const room = await prisma.room.findFirst({
    where: { id: roomId, project: { userId: user.id } },
    select: { id: true },
  });
  if (!room) return fail('Room not found.', 'NOT_FOUND', 404);

  const url = new URL(req.url);
  const limit = parseLimit(url.searchParams.get('limit'), 40, 100);
  const cursor = parseCursor(url.searchParams.get('cursor'));

  const designs = await prisma.design.findMany({
    where: { roomId, userId: user.id },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    select: designListSelect,
  });

  return ok(
    designs.map((d) => ({
      id: d.id,
      roomId: d.roomId,
      projectId: d.projectId,
      styleId: d.styleId,
      status: d.status,
      resultUrl: d.resultUrl,
      saved: d.saved,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    })),
  );
}
