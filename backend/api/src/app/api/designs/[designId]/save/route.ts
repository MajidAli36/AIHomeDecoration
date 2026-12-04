import type { Prisma } from '@prisma/client';
import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ designId: string }> };

const schema = z.object({
  title: z.string().min(1).max(120).optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { designId } = await ctx.params;
  const design = await prisma.design.findFirst({ where: { id: designId, userId: user.id } });
  if (!design) return fail('Design not found.', 'NOT_FOUND', 404);

  let title: string | undefined;
  try {
    const body = schema.parse(await req.json().catch(() => ({})));
    title = body.title;
  } catch {
    return fail('Invalid body.', 'VALIDATION', 400);
  }

  const prevInput =
    design.inputJson && typeof design.inputJson === 'object' && !Array.isArray(design.inputJson)
      ? (design.inputJson as Prisma.JsonObject)
      : {};
  const nextInput: Prisma.JsonObject = title ? { ...prevInput, title } : prevInput;
  const updated = await prisma.design.update({
    where: { id: designId },
    data: {
      saved: true,
      status: 'saved',
      inputJson: nextInput,
    },
  });

  const input = (updated.inputJson as Record<string, unknown> | null) ?? {};
  return ok({
    id: updated.id,
    roomId: updated.roomId ?? '',
    projectId: updated.projectId ?? undefined,
    styleId: updated.styleId ?? undefined,
    title: typeof input.title === 'string' ? input.title : title,
    styleName: typeof input.styleName === 'string' ? input.styleName : undefined,
    prompt: typeof input.prompt === 'string' ? input.prompt : undefined,
    originalUri: typeof input.photoUri === 'string' ? input.photoUri : undefined,
    generatedUri: updated.resultUrl ?? undefined,
    resultUrl: updated.resultUrl,
    saved: updated.saved,
    createdAt: updated.createdAt.toISOString(),
    isSimulated: false,
  });
}
