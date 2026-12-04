import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  return ok({
    planId: user.planId,
    creditBalance: user.creditBalance,
    status: 'active',
  });
}
