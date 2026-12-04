import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapProject } from '@/lib/mappers';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  propertyType: z.string().optional(),
  location: z.string().optional(),
  status: z.string().optional(),
  coverUri: z.string().nullable().optional(),
  photoUris: z.array(z.string()).optional(),
});

async function ownedProject(userId: string, id: string) {
  return prisma.project.findFirst({
    where: { id, userId },
    include: { rooms: { include: { photos: true }, orderBy: { createdAt: 'asc' } } },
  });
}

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const project = await ownedProject(user.id, id);
  if (!project) return fail('Project not found.', 'NOT_FOUND', 404);
  return ok(mapProject(project));
}

export async function PUT(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;

  try {
    const existing = await ownedProject(user.id, id);
    if (!existing) return fail('Project not found.', 'NOT_FOUND', 404);
    const body = updateSchema.parse(await req.json());
    const project = await prisma.project.update({
      where: { id },
      data: body,
      include: { rooms: { include: { photos: true }, orderBy: { createdAt: 'asc' } } },
    });
    return ok(mapProject(project));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid project payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not update project.', 'SERVER', 500);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const existing = await ownedProject(user.id, id);
  if (!existing) return fail('Project not found.', 'NOT_FOUND', 404);
  await prisma.project.delete({ where: { id } });
  return ok({ success: true });
}
