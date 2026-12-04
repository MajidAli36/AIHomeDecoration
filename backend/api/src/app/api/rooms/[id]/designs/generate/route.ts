import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { createDesignJobWithCredits, InsufficientCreditsError } from '@/lib/credits';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { enqueueDesignJob } from '@/lib/queue';

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  projectId: z.string().optional(),
  styleId: z.string().optional(),
  styleName: z.string().optional(),
  style: z.string().optional(),
  prompt: z.string().optional(),
  budgetLevel: z.string().optional(),
  keepFurniture: z.boolean().optional(),
  colors: z.array(z.string()).optional(),
  photoUri: z.string().optional(),
  creditCost: z.number().int().positive().optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id: roomId } = await ctx.params;

  try {
    const body = schema.parse(await req.json().catch(() => ({})));
    const room = await prisma.room.findFirst({
      where: { id: roomId, project: { userId: user.id } },
      select: { id: true, projectId: true },
    });
    if (!room) return fail('Room not found.', 'NOT_FOUND', 404);

    const creditCost = body.creditCost ?? 5;
    const job = await createDesignJobWithCredits({
      userId: user.id,
      roomId,
      creditCost,
      inputJson: { ...body, projectId: body.projectId ?? room.projectId },
      reason: 'ai_generate',
    });

    try {
      await enqueueDesignJob(job.id);
    } catch (queueError) {
      console.warn('Queue unavailable — job stays queued for worker retry', queueError);
    }

    return ok(
      {
        id: job.id,
        status: job.status,
        roomId,
        creditCost: job.creditCost,
        createdAt: job.createdAt.toISOString(),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof InsufficientCreditsError) {
      return fail(error.message, 'VALIDATION', 400);
    }
    if (error instanceof z.ZodError) {
      return fail('Invalid generate payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not start design job.', 'SERVER', 500);
  }
}
