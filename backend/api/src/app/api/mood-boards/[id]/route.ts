import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapMoodBoard } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody, userOwnsProject } from '@/lib/routeUtils';

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  projectId: z.string().min(1).nullable().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  itemUris: z.array(z.string().max(2000)).max(200).optional(),
  colors: z.array(z.string().max(32)).max(50).optional(),
});

function ownedBoard(userId: string, id: string) {
  return prisma.moodBoard.findFirst({ where: { id, userId } });
}

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { id } = await ctx.params;
    const board = await ownedBoard(user.id, id);
    if (!board) return fail('Mood board not found.', 'NOT_FOUND', 404);
    return ok(mapMoodBoard(board));
  } catch (error) {
    return handleRouteError(error, 'Could not load mood board.');
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { id } = await ctx.params;
    const body = await readBody(req, updateSchema);
    const existing = await ownedBoard(user.id, id);
    if (!existing) return fail('Mood board not found.', 'NOT_FOUND', 404);
    if (body.projectId && !(await userOwnsProject(user.id, body.projectId))) {
      return fail('Project not found.', 'NOT_FOUND', 404);
    }
    const board = await prisma.moodBoard.update({
      where: { id },
      data: {
        ...(body.projectId !== undefined ? { projectId: body.projectId } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.itemUris !== undefined ? { itemUris: body.itemUris } : {}),
        ...(body.colors !== undefined ? { colors: body.colors } : {}),
      },
    });
    return ok(mapMoodBoard(board));
  } catch (error) {
    return handleRouteError(error, 'Could not update mood board.');
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { id } = await ctx.params;
    const deleted = await prisma.moodBoard.deleteMany({ where: { id, userId: user.id } });
    if (deleted.count === 0) return fail('Mood board not found.', 'NOT_FOUND', 404);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error, 'Could not delete mood board.');
  }
}
