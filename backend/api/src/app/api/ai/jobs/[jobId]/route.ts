import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ jobId: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { jobId } = await ctx.params;

  const job = await prisma.aiJob.findFirst({
    where: { id: jobId, userId: user.id },
    select: {
      id: true,
      designId: true,
      status: true,
      roomId: true,
      resultUrl: true,
      errorMessage: true,
      creditCost: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!job) return fail('Job not found.', 'NOT_FOUND', 404);

  return ok({
    id: job.id,
    designId: job.designId,
    status: job.status,
    roomId: job.roomId,
    resultUrl: job.resultUrl,
    errorMessage: job.errorMessage,
    creditCost: job.creditCost,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
  });
}
