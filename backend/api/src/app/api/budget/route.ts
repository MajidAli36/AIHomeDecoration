import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapExpense } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody, userOwnsProject } from '@/lib/routeUtils';

const createSchema = z.object({
  projectId: z.string().min(1),
  amount: z.number().finite().positive(),
  currency: z.enum(['PKR', 'USD']).default('PKR'),
  category: z.enum(['Materials', 'Labour', 'Contractor', 'Transport', 'Misc']),
  date: z.string().min(8).max(40).optional(),
  paidTo: z.string().max(200).optional(),
  note: z.string().max(2000).optional(),
  receiptUri: z.string().max(2000).nullable().optional(),
});

/** GET /api/budget?projectId= — expenses for a project (all projects if omitted). */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const projectId = new URL(req.url).searchParams.get('projectId')?.trim() || undefined;
    const items = await prisma.budgetExpense.findMany({
      where: { userId: user.id, ...(projectId ? { projectId } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 1000,
    });
    return ok(items.map(mapExpense));
  } catch (error) {
    return handleRouteError(error, 'Could not load expenses.');
  }
}

/** POST /api/budget — add an expense. */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const body = await readBody(req, createSchema);
    if (!(await userOwnsProject(user.id, body.projectId))) {
      return fail('Project not found.', 'NOT_FOUND', 404);
    }
    const expense = await prisma.budgetExpense.create({
      data: {
        userId: user.id,
        projectId: body.projectId,
        amount: body.amount,
        currency: body.currency,
        category: body.category,
        date: body.date ?? new Date().toISOString().slice(0, 10),
        paidTo: body.paidTo,
        note: body.note,
        receiptUri: body.receiptUri ?? null,
      },
    });
    return ok(mapExpense(expense), { status: 201 });
  } catch (error) {
    return handleRouteError(error, 'Could not add expense.');
  }
}
