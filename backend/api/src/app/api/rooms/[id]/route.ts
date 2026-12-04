import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapRoom } from '@/lib/mappers';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  roomType: z.string().optional(),
  width: z.number().positive().optional(),
  length: z.number().positive().optional(),
  height: z.number().positive().optional(),
  unit: z.enum(['m', 'cm', 'ft', 'in']).optional(),
  notes: z.string().optional(),
  measurements: z.any().optional(),
  scanId: z.string().nullable().optional(),
});

async function ownedRoom(userId: string, roomId: string) {
  return prisma.room.findFirst({
    where: { id: roomId, project: { userId } },
    include: { photos: true },
  });
}

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const room = await ownedRoom(user.id, id);
  if (!room) return fail('Room not found.', 'NOT_FOUND', 404);
  return ok(mapRoom(room));
}

export async function PUT(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;

  try {
    const existing = await ownedRoom(user.id, id);
    if (!existing) return fail('Room not found.', 'NOT_FOUND', 404);
    const body = updateSchema.parse(await req.json());
    const room = await prisma.room.update({
      where: { id },
      data: body,
      include: { photos: true },
    });
    return ok(mapRoom(room));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid room payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not update room.', 'SERVER', 500);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const existing = await ownedRoom(user.id, id);
  if (!existing) return fail('Room not found.', 'NOT_FOUND', 404);
  await prisma.room.delete({ where: { id } });
  return ok({ deleted: true });
}
