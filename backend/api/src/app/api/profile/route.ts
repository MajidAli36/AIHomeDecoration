import { z } from 'zod';

import { requireUser, toAuthUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

const updateSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional(),
  avatarUri: z.string().nullable().optional(),
  onboardingComplete: z.boolean().optional(),
  profileSetupComplete: z.boolean().optional(),
});

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  return ok(toAuthUser(user));
}

export async function PUT(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  try {
    const body = updateSchema.parse(await req.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: body,
    });
    return ok(toAuthUser(updated));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid profile payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not update profile.', 'SERVER', 500);
  }
}

export async function DELETE(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  await prisma.user.delete({ where: { id: user.id } });
  return ok({ deleted: true });
}
