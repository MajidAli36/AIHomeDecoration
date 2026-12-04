import { z } from 'zod';

import { prisma } from '@/lib/prisma';

import { fail } from './http';

/** Parse + validate a JSON body. Throws ZodError (also for malformed JSON). */
export async function readBody<S extends z.ZodTypeAny>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new z.ZodError([{ code: 'custom', message: 'Invalid JSON body.', path: [] }]);
  }
  return schema.parse(raw);
}

/** Map thrown errors to the shared `{ message, code, errors }` failure shape. */
export function handleRouteError(error: unknown, fallbackMessage: string) {
  if (error instanceof z.ZodError) {
    return fail(
      'Invalid request.',
      'VALIDATION',
      400,
      error.flatten().fieldErrors as Record<string, string[]>,
    );
  }
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  if (code === 'P2021' || code === 'P2022') {
    return fail('Database tables missing. Run prisma db push / migrate on the server.', 'SERVER', 503);
  }
  console.error(error);
  return fail(fallbackMessage, 'SERVER', 500);
}

export async function userOwnsProject(userId: string, projectId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    select: { id: true },
  });
  return Boolean(project);
}
