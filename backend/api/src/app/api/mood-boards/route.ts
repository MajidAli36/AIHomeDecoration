import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapMoodBoard } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody, userOwnsProject } from '@/lib/routeUtils';

const createSchema = z.object({
  projectId: z.string().min(1).nullable().optional(),
  title: z.string().trim().min(1).max(200),
  itemUris: z.array(z.string().max(2000)).max(200).default([]),
  colors: z.array(z.string().max(32)).max(50).default([]),
});

/** GET /api/mood-boards[?projectId=] */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const projectId = new URL(req.url).searchParams.get('projectId')?.trim() || undefined;
    const boards = await prisma.moodBoard.findMany({
      where: { userId: user.id, ...(projectId ? { projectId } : {}) },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      take: 200,
    });
    return ok(boards.map(mapMoodBoard));
  } catch (error) {
    return handleRouteError(error, 'Could not load mood boards.');
  }
}

/** POST /api/mood-boards */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const body = await readBody(req, createSchema);
    if (body.projectId && !(await userOwnsProject(user.id, body.projectId))) {
      return fail('Project not found.', 'NOT_FOUND', 404);
    }
    const board = await prisma.moodBoard.create({
      data: {
        userId: user.id,
        projectId: body.projectId ?? null,
        title: body.title,
        itemUris: body.itemUris,
        colors: body.colors,
      },
    });
    return ok(mapMoodBoard(board), { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Could not create mood board.');
  }
}
