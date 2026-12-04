import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

function num(raw: string | null) {
  const n = Number(raw ?? 0);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** GET /api/budget/summary?projectId=&budgetAmount=&estimateTotal=&currency= */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const params = new URL(req.url).searchParams;
    const projectId = params.get('projectId')?.trim();
    if (!projectId) return fail('projectId is required.', 'VALIDATION', 400);
    const currency = params.get('currency')?.toUpperCase() === 'USD' ? 'USD' : 'PKR';

    const agg = await prisma.budgetExpense.aggregate({
      where: { userId: user.id, projectId, currency },
      _sum: { amount: true },
    });

    return ok({
      projectId,
      budgetAmount: num(params.get('budgetAmount')),
      estimateTotal: num(params.get('estimateTotal')),
      actualSpent: agg._sum.amount ?? 0,
      currency,
    });
  } catch (error) {
    return handleRouteError(error, 'Could not load budget summary.');
  }
}
