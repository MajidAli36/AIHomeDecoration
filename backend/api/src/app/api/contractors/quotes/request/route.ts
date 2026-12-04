import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { mapQuote, mapQuoteRequest } from '@/lib/dto';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { handleRouteError, readBody } from '@/lib/routeUtils';

const requestSchema = z.object({
  estimateId: z.string().min(1),
  projectId: z.string().min(1),
  contractorIds: z.array(z.string().min(1)).min(1, 'Select at least one contractor.').max(10),
  message: z.string().max(2000).default(''),
  estimateTotal: z.number().finite().positive().optional(),
});

/** Sample-quote generator (same heuristic the mobile mock used). Replace with real vendor flow later. */
function sampleQuoteAmount(rating: number, contractorId: string, estimateTotal: number) {
  const jitter = 0.88 + (rating / 10) * 0.2 + (contractorId.length % 7) * 0.01;
  return Math.round((estimateTotal * jitter) / 1000) * 1000;
}

/** POST /api/contractors/quotes/request */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  try {
    const body = await readBody(req, requestSchema);
    const contractorIds = [...new Set(body.contractorIds)];

    const estimate = await prisma.estimate.findFirst({
      where: { id: body.estimateId, userId: user.id },
      select: { id: true, projectId: true, grandTotal: true },
    });
    if (!estimate) return fail('Estimate not found.', 'NOT_FOUND', 404);
    if (estimate.projectId !== body.projectId) {
      return fail('Estimate does not belong to this project.', 'VALIDATION', 400);
    }

    const contractors = await prisma.contractorListing.findMany({
      where: { id: { in: contractorIds }, active: true },
    });
    const byId = new Map(contractors.map((c) => [c.id, c]));
    const unknown = contractorIds.filter((id) => !byId.has(id));
    if (unknown.length) {
      return fail('Unknown contractor selected.', 'VALIDATION', 400, {
        contractorIds: unknown.map((id) => `Contractor not found: ${id}`),
      });
    }

    const baseTotal = body.estimateTotal ?? (estimate.grandTotal > 0 ? estimate.grandTotal : 450_000);

    const { request, quotes } = await prisma.$transaction(async (tx) => {
      const created = await tx.quoteRequest.create({
        data: {
          userId: user.id,
          estimateId: body.estimateId,
          projectId: body.projectId,
          contractorIds,
          message: body.message.trim() || 'Please quote against this sample estimate.',
          status: 'received',
        },
      });
      const createdQuotes = [];
      for (const [index, contractorId] of contractorIds.entries()) {
        const contractor = byId.get(contractorId)!;
        createdQuotes.push(
          await tx.quote.create({
            data: {
              requestId: created.id,
              contractorId,
              amount: sampleQuoteAmount(contractor.rating, contractorId, baseTotal) + index * 15000,
              currency: 'PKR',
              timelineDays: 14 + index * 7 + Math.round(contractor.yearsExperience / 2),
              notes: `Sample quote from ${contractor.name}. Not a real offer.`,
            },
          }),
        );
      }
      return { request: created, quotes: createdQuotes };
    });

    return ok(
      { request: mapQuoteRequest(request), quotes: quotes.map(mapQuote) },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error, 'Could not request quotes.');
  }
}
