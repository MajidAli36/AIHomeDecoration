import { requireUser } from '@/lib/auth';
import { mapTask } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

/** GET /api/planner?projectId= */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const projectId = new URL(req.url).searchParams.get('projectId')?.trim();
    if (!projectId) return fail('projectId is required.', 'VALIDATION', 400);
    const tasks = await prisma.plannerTask.findMany({
      where: { userId: user.id, projectId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
    });
    return ok(tasks.map(mapTask));
  } catch (error) {
    return handleRouteError(error, 'Could not load tasks.');
  }
}
