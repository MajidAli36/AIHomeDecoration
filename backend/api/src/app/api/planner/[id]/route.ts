import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapTask } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody } from '@/lib/routeUtils';

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = z
  .object({
    done: z.boolean().optional(),
    /** Pass null (or empty string) to clear the due date. */
    dueDate: z.string().max(40).nullable().optional(),
  })
  .refine((v) => v.done !== undefined || v.dueDate !== undefined, {
    message: 'Provide done and/or dueDate.',
  });

/** PATCH /api/planner/[id] { done?, dueDate? } */
export async function PATCH(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { id } = await ctx.params;
    const body = await readBody(req, patchSchema);
    const existing = await prisma.plannerTask.findFirst({
      where: { id, userId: user.id },
      select: { id: true },
    });
    if (!existing) return fail('Task not found.', 'NOT_FOUND', 404);

    const task = await prisma.plannerTask.update({
      where: { id },
      data: {
        ...(body.done !== undefined ? { done: body.done } : {}),
        ...(body.dueDate !== undefined ? { dueDate: body.dueDate || null } : {}),
      },
    });
    return ok(mapTask(task));
  } catch (error) {
    return handleRouteError(error, 'Could not update task.');
  }
}
