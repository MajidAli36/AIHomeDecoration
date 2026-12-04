import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody } from '@/lib/routeUtils';

const feedbackSchema = z.object({
  message: z.string().trim().min(1, 'Message is required.').max(5000),
  email: z
    .string()
    .trim()
    .max(320)
    .email()
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

/** POST /api/feedback — auth optional (attaches userId when a valid Bearer token is sent). */
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const body = await readBody(req, feedbackSchema);
    const saved = await prisma.feedbackMessage.create({
      data: {
        userId: user?.id ?? null,
        message: body.message,
        email: body.email ?? user?.email ?? null,
      },
      select: { id: true, createdAt: true },
    });
    return ok({ id: saved.id, createdAt: saved.createdAt.toISOString(), success: true }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Could not send feedback.');
  }
}
