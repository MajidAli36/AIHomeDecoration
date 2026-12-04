import { requireUser } from '@/lib/auth';
import { mapQuote, mapQuoteRequest } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

/**
 * GET /api/contractors/quotes[?requestId=&projectId=]
 * Returns { requests, quotes } for the signed-in user (newest first).
 */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const params = new URL(req.url).searchParams;
    const requestId = params.get('requestId')?.trim() || undefined;
    const projectId = params.get('projectId')?.trim() || undefined;

    const requests = await prisma.quoteRequest.findMany({
      where: {
        userId: user.id,
        ...(requestId ? { id: requestId } : {}),
        ...(projectId ? { projectId } : {}),
      },
      include: { quotes: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 100,
    });

    return ok({
      requests: requests.map(mapQuoteRequest),
      quotes: requests.flatMap((r) => r.quotes.map(mapQuote)),
    });
  } catch (error) {
    return handleRouteError(error, 'Could not load quotes.');
  }
}
