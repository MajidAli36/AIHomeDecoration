import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapEstimate } from '@/lib/mappers';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const estimate = await prisma.estimate.findFirst({
    where: { id, userId: user.id },
    // Detail needs line items; still omit unused inputSnapshot blob.
    select: {
      id: true,
      projectId: true,
      roomId: true,
      title: true,
      currency: true,
      countryCode: true,
      countryLabel: true,
      qualityTier: true,
      wastagePercent: true,
      curtainFullness: true,
      materials: true,
      labor: true,
      additionalCharges: true,
      materialSubtotal: true,
      laborSubtotal: true,
      structureSubtotal: true,
      interiorSubtotal: true,
      exteriorSubtotal: true,
      grandTotal: true,
      variancePercent: true,
      grandTotalLow: true,
      grandTotalHigh: true,
      quantitySummary: true,
      quantityLabels: true,
      scopeLabels: true,
      notes: true,
      fromImageMock: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!estimate) return fail('Estimate not found.', 'NOT_FOUND', 404);
  return ok(mapEstimate(estimate));
}

export async function DELETE(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;
  const deleted = await prisma.estimate.deleteMany({
    where: { id, userId: user.id },
  });
  if (deleted.count === 0) return fail('Estimate not found.', 'NOT_FOUND', 404);
  return ok({ deleted: true });
}
