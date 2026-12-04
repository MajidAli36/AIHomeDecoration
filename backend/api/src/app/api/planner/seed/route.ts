import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapTask } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody, userOwnsProject } from '@/lib/routeUtils';

type Phase = 'Demolition' | 'Grey structure' | 'Finishing' | 'Furnishing';

const RENOVATION_TEMPLATE: Array<{ phase: Phase; title: string }> = [
  { phase: 'Demolition', title: 'Protect floors and remove loose fixtures' },
  { phase: 'Demolition', title: 'Hack tiles / old paint where needed' },
  { phase: 'Grey structure', title: 'Confirm plumbing & electrical rough-in' },
  { phase: 'Finishing', title: 'Flooring and wall finishes' },
  { phase: 'Finishing', title: 'Paint and fixtures' },
  { phase: 'Furnishing', title: 'Place furniture and accessories' },
];

const NEW_BUILD_TEMPLATE: Array<{ phase: Phase; title: string }> = [
  { phase: 'Grey structure', title: 'Foundations and slab complete' },
  { phase: 'Grey structure', title: 'Brickwork and lintels' },
  { phase: 'Finishing', title: 'Plaster and waterproofing' },
  { phase: 'Finishing', title: 'Tiles, paint, carpentry' },
  { phase: 'Furnishing', title: 'Final clean and furnish' },
];

const seedSchema = z.object({
  projectId: z.string().min(1),
  kind: z.enum(['renovation', 'new_build']).default('renovation'),
});

/** POST /api/planner/seed — idempotent: returns existing tasks if the project already has any. */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { projectId, kind } = await readBody(req, seedSchema);
    if (!(await userOwnsProject(user.id, projectId))) {
      return fail('Project not found.', 'NOT_FOUND', 404);
    }

    const where = { userId: user.id, projectId };
    const order = [{ sortOrder: 'asc' as const }, { createdAt: 'asc' as const }, { id: 'asc' as const }];

    const existing = await prisma.plannerTask.findMany({ where, orderBy: order });
    if (existing.length) return ok(existing.map(mapTask));

    const template = kind === 'new_build' ? NEW_BUILD_TEMPLATE : RENOVATION_TEMPLATE;
    await prisma.plannerTask.createMany({
      data: template.map((row, index) => ({
        userId: user.id,
        projectId,
        phase: row.phase,
        title: row.title,
        sortOrder: index,
      })),
    });
    const created = await prisma.plannerTask.findMany({ where, orderBy: order });
    return ok(created.map(mapTask), { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Could not seed planner tasks.');
  }
}
