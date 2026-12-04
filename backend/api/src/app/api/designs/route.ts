import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { designListSelect } from '@/lib/mappers';
import { parseCursor, parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  const url = new URL(req.url);
  const limit = parseLimit(url.searchParams.get('limit'), 40, 100);
  const cursor = parseCursor(url.searchParams.get('cursor'));

  const designs = await prisma.design.findMany({
    where: { userId: user.id, saved: true },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    select: designListSelect,
  });

  return ok(
    designs.map((d) => {
      const input = (d.inputJson as Record<string, unknown> | null) ?? {};
      return {
        id: d.id,
        jobId: d.id,
        roomId: d.roomId ?? '',
        projectId: d.projectId ?? undefined,
        styleId: d.styleId ?? undefined,
        styleName: typeof input.styleName === 'string' ? input.styleName : undefined,
        title: typeof input.title === 'string' ? input.title : undefined,
        prompt: typeof input.prompt === 'string' ? input.prompt : undefined,
        originalUri: typeof input.photoUri === 'string' ? input.photoUri : undefined,
        generatedUri: d.resultUrl ?? undefined,
        resultUrl: d.resultUrl,
        createdAt: d.createdAt.toISOString(),
        isSimulated: false,
      };
    }),
  );
}
