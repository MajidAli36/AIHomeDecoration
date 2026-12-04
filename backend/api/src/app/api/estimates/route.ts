import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { buildRenovationEstimate } from '@/lib/estimates';
import { fail, ok } from '@/lib/http';
import { estimateListSelect, mapEstimate } from '@/lib/mappers';
import { parseCursor, parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';

const opening = z.object({ width: z.number(), height: z.number() });

const createSchema = z.object({
  projectId: z.string(),
  roomId: z.string(),
  title: z.string(),
  currency: z.enum(['PKR', 'USD', 'AED', 'GBP', 'EUR']),
  countryCode: z.string().optional(),
  qualityTier: z.enum(['economy', 'standard', 'premium']).optional(),
  roomWidthM: z.number(),
  roomLengthM: z.number(),
  roomHeightM: z.number(),
  doorOpenings: z.array(opening).default([]),
  windowOpenings: z.array(opening).default([]),
  wastagePercent: z.number(),
  curtainFullness: z.number(),
  wallPaintPricePerLitre: z.number(),
  paintCoverageSqmPerLitre: z.number(),
  wallpaperPricePerRoll: z.number(),
  wallpaperCoverageSqmPerRoll: z.number(),
  floorTilePricePerSqm: z.number(),
  ceilingPricePerSqm: z.number(),
  skirtingPricePerMeter: z.number(),
  curtainPricePerMeterWidth: z.number(),
  laborHourlyRate: z.number(),
  laborHours: z.number(),
  additionalCharges: z.number(),
  brickPrice: z.number().optional(),
  bricksPerSqmWall: z.number().optional(),
  cementBagPrice: z.number().optional(),
  sandCftPrice: z.number().optional(),
  bajriCftPrice: z.number().optional(),
  steelKgPrice: z.number().optional(),
  includeStructure: z.boolean().optional(),
  includeExterior: z.boolean().optional(),
  includeInterior: z.boolean().optional(),
  fromImageMock: z.boolean().optional(),
  notes: z.string().optional(),
});

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const url = new URL(req.url);
  const limit = parseLimit(url.searchParams.get('limit'), 40, 100);
  const cursor = parseCursor(url.searchParams.get('cursor'));
  const estimates = await prisma.estimate.findMany({
    where: { userId: user.id },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    select: estimateListSelect,
  });
  return ok(estimates.map(mapEstimate));
}

export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  try {
    const body = createSchema.parse(await req.json());
    const room = await prisma.room.findFirst({
      where: { id: body.roomId, projectId: body.projectId, project: { userId: user.id } },
      select: { id: true },
    });
    if (!room) return fail('Room not found for this project.', 'NOT_FOUND', 404);

    const built = buildRenovationEstimate(body);
    const variancePercent = 5;
    const grandTotalLow = Math.round(built.grandTotal * 0.95 * 100) / 100;
    const grandTotalHigh = Math.round(built.grandTotal * 1.05 * 100) / 100;
    const estimate = await prisma.estimate.create({
      data: {
        userId: user.id,
        projectId: body.projectId,
        roomId: body.roomId,
        title: built.title,
        currency: built.currency,
        countryCode: body.countryCode?.toUpperCase() ?? 'PK',
        qualityTier: body.qualityTier ?? 'standard',
        wastagePercent: built.wastagePercent,
        curtainFullness: built.curtainFullness,
        materials: built.materials,
        labor: built.labor,
        additionalCharges: built.additionalCharges,
        materialSubtotal: built.materialSubtotal,
        laborSubtotal: built.laborSubtotal,
        structureSubtotal: built.structureSubtotal,
        interiorSubtotal: built.interiorSubtotal,
        exteriorSubtotal: built.exteriorSubtotal,
        grandTotal: built.grandTotal,
        variancePercent,
        grandTotalLow,
        grandTotalHigh,
        quantitySummary: built.quantitySummary,
        notes: built.notes,
        fromImageMock: built.fromImageMock,
        inputSnapshot: body,
      },
    });
    return ok(mapEstimate(estimate), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid estimate payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not create estimate.', 'SERVER', 500);
  }
}
