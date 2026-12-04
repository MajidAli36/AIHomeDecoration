import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapRoom } from '@/lib/mappers';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

const roomSchema = z.object({
  name: z.string().min(1),
  roomType: z.string().min(1),
  width: z.number().positive(),
  length: z.number().positive(),
  height: z.number().positive(),
  unit: z.enum(['m', 'cm', 'ft', 'in']).default('m'),
  notes: z.string().optional(),
});

async function assertProject(userId: string, projectId: string) {
  return prisma.project.findFirst({ where: { id: projectId, userId } });
}

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id: projectId } = await ctx.params;
  if (!(await assertProject(user.id, projectId))) {
    return fail('Project not found.', 'NOT_FOUND', 404);
  }
  const rooms = await prisma.room.findMany({
    where: { projectId },
    include: { photos: true },
    orderBy: { createdAt: 'asc' },
  });
  return ok(rooms.map(mapRoom));
}

export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id: projectId } = await ctx.params;
  if (!(await assertProject(user.id, projectId))) {
    return fail('Project not found.', 'NOT_FOUND', 404);
  }

  try {
    const body = roomSchema.parse(await req.json());
    const room = await prisma.room.create({
      data: {
        projectId,
        name: body.name,
        roomType: body.roomType,
        width: body.width,
        length: body.length,
        height: body.height,
        unit: body.unit,
        notes: body.notes ?? '',
      },
      include: { photos: true },
    });
    await prisma.project.update({ where: { id: projectId }, data: { updatedAt: new Date() } });
    return ok(mapRoom(room), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid room payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not create room.', 'SERVER', 500);
  }
}
