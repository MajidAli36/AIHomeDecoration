import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

const schema = z.object({
  planId: z.enum(['free', 'starter', 'pro']),
});

const CREDITS: Record<string, number> = {
  free: 3,
  starter: 40,
  pro: 150,
};

/** Plan upgrade — atomic balance + ledger write. */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  try {
    const body = schema.parse(await req.json());
    const credits = CREDITS[body.planId] ?? 3;

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.user.update({
        where: { id: user.id },
        data: { planId: body.planId, creditBalance: credits },
        select: { planId: true, creditBalance: true },
      });
      await tx.creditTransaction.create({
        data: {
          userId: user.id,
          delta: credits - user.creditBalance,
          reason: `upgrade_${body.planId}`,
        },
      });
      return next;
    });

    return ok({
      planId: updated.planId,
      creditBalance: updated.creditBalance,
      status: 'active',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid plan.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not upgrade.', 'SERVER', 500);
  }
}
