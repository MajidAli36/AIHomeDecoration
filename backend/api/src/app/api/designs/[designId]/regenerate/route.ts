import { requireUser } from '@/lib/auth';
import { createDesignJobWithCredits, InsufficientCreditsError } from '@/lib/credits';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { enqueueDesignJob } from '@/lib/queue';

type Ctx = { params: Promise<{ designId: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { designId } = await ctx.params;

  const design = await prisma.design.findFirst({
    where: { id: designId, userId: user.id },
    select: { id: true, roomId: true, inputJson: true },
  });
  if (!design) return fail('Design not found.', 'NOT_FOUND', 404);

  const creditCost = 5;
  try {
    const job = await createDesignJobWithCredits({
      userId: user.id,
      roomId: design.roomId,
      creditCost,
      inputJson: { ...(design.inputJson as object), regenerateFrom: design.id },
      reason: 'ai_regenerate',
    });

    try {
      await enqueueDesignJob(job.id);
    } catch (e) {
      console.warn('Queue unavailable', e);
    }

    return ok({ id: job.id, status: 'queued', creditCost }, { status: 201 });
  } catch (error) {
    if (error instanceof InsufficientCreditsError) {
      return fail(error.message, 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not regenerate design.', 'SERVER', 500);
  }
}
