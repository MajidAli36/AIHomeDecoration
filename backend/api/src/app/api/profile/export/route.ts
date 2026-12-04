import { requireUser, toAuthUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  const [projects, estimates, designs, credits] = await Promise.all([
    prisma.project.findMany({
      where: { userId: user.id },
      include: { rooms: { include: { photos: true } } },
    }),
    prisma.estimate.findMany({ where: { userId: user.id } }),
    prisma.design.findMany({ where: { userId: user.id } }),
    prisma.creditTransaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 200,
    }),
  ]);

  return ok({
    exportedAt: new Date().toISOString(),
    user: toAuthUser(user),
    projects,
    estimates,
    designs,
    creditTransactions: credits,
  });
}
