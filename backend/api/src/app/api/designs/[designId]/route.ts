import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ designId: string }> };

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { designId } = await ctx.params;
  const deleted = await prisma.design.deleteMany({
    where: { id: designId, userId: user.id },
  });
  if (deleted.count === 0) return fail('Design not found.', 'NOT_FOUND', 404);
  return ok({ deleted: true });
}
