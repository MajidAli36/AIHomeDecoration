import { requireUser } from '@/lib/auth';
import { mapQuote, mapQuoteRequest } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError } from '@/lib/routeUtils';

type Ctx = { params: Promise<{ id: string }> };

/** POST /api/contractors/quotes/[id]/accept — [id] is the quote id. */
export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const { id } = await ctx.params;
    const quote = await prisma.quote.findFirst({
      where: { id, request: { userId: user.id } },
    });
    if (!quote) return fail('Quote not found.', 'NOT_FOUND', 404);

    const request = await prisma.quoteRequest.update({
      where: { id: quote.requestId },
      data: { status: 'accepted' },
    });
    return ok({ request: mapQuoteRequest(request), quote: mapQuote(quote) });
  } catch (error) {
    return handleRouteError(error, 'Could not accept quote.');
  }
}
