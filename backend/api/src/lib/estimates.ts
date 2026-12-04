/**
 * Server-side sample estimate builder (aligned with mobile src/utils/estimates.ts).
 * Sample rates only — not contractor quotes.
 */

export type EstimateInputBody = {
  projectId: string;
  roomId: string;
  title: string;
  currency: 'PKR' | 'USD' | 'AED' | 'GBP' | 'EUR';
  roomWidthM: number;
  roomLengthM: number;
  roomHeightM: number;
  doorOpenings: Array<{ width: number; height: number }>;
  windowOpenings: Array<{ width: number; height: number }>;
  wastagePercent: number;
  curtainFullness: number;
  wallPaintPricePerLitre: number;
  paintCoverageSqmPerLitre: number;
  wallpaperPricePerRoll: number;
  wallpaperCoverageSqmPerRoll: number;
  floorTilePricePerSqm: number;
  ceilingPricePerSqm: number;
  skirtingPricePerMeter: number;
  curtainPricePerMeterWidth: number;
  laborHourlyRate: number;
  laborHours: number;
  additionalCharges: number;
  brickPrice?: number;
  bricksPerSqmWall?: number;
  cementBagPrice?: number;
  sandCftPrice?: number;
  includeStructure?: boolean;
  includeExterior?: boolean;
  includeInterior?: boolean;
  fromImageMock?: boolean;
  notes?: string;
};

const RATES = {
  brickPerPiece: 18,
  bricksPerSqmWall: 55,
  cementBag: 1450,
  cementBagsPerSqmMasonry: 0.22,
  cementBagsPerSqmInteriorPlaster: 0.12,
  cementBagsPerSqmExteriorPlaster: 0.15,
  sandCft: 55,
  sandCftPerCementBag: 4.5,
  interiorPlasterPerSqm: 180,
  exteriorPlasterPerSqm: 220,
  exteriorPaintPerLitre: 1600,
  exteriorPaintCoverageSqmPerLitre: 9,
  doorInstallEach: 12000,
  windowInstallEach: 8000,
  laborMasonPerHour: 900,
  laborHoursPerSqmWall: 0.35,
  laborHoursPerSqmFinish: 0.25,
};

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function line(
  name: string,
  category: string,
  group: string,
  quantity: number,
  unit: string,
  unitPrice: number,
  wastagePercent: number,
) {
  const q = round2(quantity);
  return {
    id: `emat_${Math.random().toString(36).slice(2, 10)}`,
    name,
    category,
    group,
    quantity: q,
    unit,
    unitPrice,
    wastagePercent,
    total: round2(q * unitPrice),
    isSamplePrice: true as const,
  };
}

export function buildRenovationEstimate(input: EstimateInputBody) {
  const includeStructure = input.includeStructure !== false;
  const includeExterior = input.includeExterior !== false;
  const includeInterior = input.includeInterior !== false;

  const floorArea = input.roomWidthM * input.roomLengthM;
  const wallAreaGross = 2 * (input.roomWidthM + input.roomLengthM) * input.roomHeightM;
  const openings = [...input.doorOpenings, ...input.windowOpenings];
  const openingArea = openings.reduce((s, o) => s + o.width * o.height, 0);
  const netWallArea = Math.max(0, wallAreaGross - openingArea);
  const exteriorWallArea = round2(2 * (input.roomWidthM + input.roomLengthM) * input.roomHeightM);

  const brickPrice = input.brickPrice ?? RATES.brickPerPiece;
  const bricksPerSqm = input.bricksPerSqmWall ?? RATES.bricksPerSqmWall;
  const cementBagPrice = input.cementBagPrice ?? RATES.cementBag;
  const sandCftPrice = input.sandCftPrice ?? RATES.sandCft;

  const brickCount = Math.ceil(wallAreaGross * bricksPerSqm * (1 + input.wastagePercent / 100));
  const cementBags = round2(
    (includeStructure ? wallAreaGross * RATES.cementBagsPerSqmMasonry : 0) +
      (includeInterior ? netWallArea * RATES.cementBagsPerSqmInteriorPlaster : 0) +
      (includeExterior ? exteriorWallArea * RATES.cementBagsPerSqmExteriorPlaster : 0),
  );
  const sandCft = round2(cementBags * RATES.sandCftPerCementBag);

  const paintQty =
    input.paintCoverageSqmPerLitre > 0
      ? (netWallArea * (1 + input.wastagePercent / 100)) / input.paintCoverageSqmPerLitre
      : 0;
  const wallpaperQty =
    input.wallpaperCoverageSqmPerRoll > 0
      ? Math.ceil((netWallArea * (1 + input.wastagePercent / 100)) / input.wallpaperCoverageSqmPerRoll)
      : 0;
  const floorQty = floorArea * (1 + input.wastagePercent / 100);
  const perimeter = 2 * (input.roomWidthM + input.roomLengthM);
  const doorWidths = input.doorOpenings.reduce((s, d) => s + d.width, 0);
  const skirtingQty = Math.max(0, perimeter - doorWidths);
  const curtainQty =
    input.windowOpenings.reduce((s, w) => s + w.width, 0) * Math.max(1, input.curtainFullness);
  const exteriorPaintQty =
    RATES.exteriorPaintCoverageSqmPerLitre > 0
      ? (exteriorWallArea * (1 + input.wastagePercent / 100)) / RATES.exteriorPaintCoverageSqmPerLitre
      : 0;

  const materials = [];
  if (includeStructure) {
    materials.push(
      line('Bricks (wall)', 'Masonry', 'Structure', brickCount, 'pcs', brickPrice, input.wastagePercent),
      line('Cement (masonry + plaster)', 'Cement', 'Structure', cementBags, 'bag', cementBagPrice, 0),
      line('Sand', 'Aggregates', 'Structure', sandCft, 'cft', sandCftPrice, 0),
    );
  }
  if (includeInterior) {
    materials.push(
      line('Interior plaster', 'Plaster', 'Interior', netWallArea * (1 + input.wastagePercent / 100), 'sqm', RATES.interiorPlasterPerSqm, input.wastagePercent),
      line('Wall paint (interior)', 'Wall paint', 'Interior', paintQty, 'litre', input.wallPaintPricePerLitre, input.wastagePercent),
      line('Wallpaper', 'Wallpaper', 'Interior', wallpaperQty, 'roll', input.wallpaperPricePerRoll, input.wastagePercent),
      line('Floor tiles', 'Ceramic tiles', 'Interior', floorQty, 'sqm', input.floorTilePricePerSqm, input.wastagePercent),
      line('Ceiling finish', 'Gypsum', 'Interior', floorArea, 'sqm', input.ceilingPricePerSqm, 0),
      line('Skirting', 'Wood panels', 'Interior', skirtingQty, 'm', input.skirtingPricePerMeter, 0),
      line('Curtains', 'Accessories', 'Interior', curtainQty, 'm width', input.curtainPricePerMeterWidth, 0),
    );
  }
  if (includeExterior) {
    materials.push(
      line('Exterior plaster', 'Plaster', 'Exterior', exteriorWallArea * (1 + input.wastagePercent / 100), 'sqm', RATES.exteriorPlasterPerSqm, input.wastagePercent),
      line('Exterior paint', 'Exterior paint', 'Exterior', exteriorPaintQty, 'litre', RATES.exteriorPaintPerLitre, input.wastagePercent),
    );
  }
  if (input.doorOpenings.length) {
    materials.push(line('Door installation (sample)', 'Doors', 'Openings', input.doorOpenings.length, 'pcs', RATES.doorInstallEach, 0));
  }
  if (input.windowOpenings.length) {
    materials.push(line('Window installation (sample)', 'Windows', 'Openings', input.windowOpenings.length, 'pcs', RATES.windowInstallEach, 0));
  }

  const masonryHours = round2(wallAreaGross * RATES.laborHoursPerSqmWall);
  const finishHours = round2(
    (includeInterior ? netWallArea + floorArea : 0) * RATES.laborHoursPerSqmFinish +
      (includeExterior ? exteriorWallArea * RATES.laborHoursPerSqmFinish * 0.6 : 0),
  );

  const labor = [
    {
      id: `elab_${Math.random().toString(36).slice(2, 10)}`,
      description: 'Masonry / wall labour',
      group: 'Labour',
      hours: masonryHours,
      hourlyRate: RATES.laborMasonPerHour,
      total: round2(masonryHours * RATES.laborMasonPerHour),
      isSamplePrice: true as const,
    },
    {
      id: `elab_${Math.random().toString(36).slice(2, 10)}`,
      description: 'Interior / exterior finishing labour',
      group: 'Labour',
      hours: finishHours,
      hourlyRate: input.laborHourlyRate || 1500,
      total: round2(finishHours * (input.laborHourlyRate || 1500)),
      isSamplePrice: true as const,
    },
    {
      id: `elab_${Math.random().toString(36).slice(2, 10)}`,
      description: 'General renovation labour',
      group: 'Labour',
      hours: input.laborHours,
      hourlyRate: input.laborHourlyRate,
      total: round2(input.laborHours * input.laborHourlyRate),
      isSamplePrice: true as const,
    },
  ];

  const materialSubtotal = round2(materials.reduce((s, m) => s + m.total, 0));
  const laborSubtotal = round2(labor.reduce((s, l) => s + l.total, 0));
  const structureSubtotal = round2(materials.filter((m) => m.group === 'Structure').reduce((s, m) => s + m.total, 0));
  const interiorSubtotal = round2(materials.filter((m) => m.group === 'Interior').reduce((s, m) => s + m.total, 0));
  const exteriorSubtotal = round2(materials.filter((m) => m.group === 'Exterior').reduce((s, m) => s + m.total, 0));

  return {
    title: input.title.trim() || 'Room estimate',
    currency: input.currency,
    wastagePercent: input.wastagePercent,
    curtainFullness: input.curtainFullness,
    materials,
    labor,
    additionalCharges: input.additionalCharges,
    materialSubtotal,
    laborSubtotal,
    structureSubtotal,
    interiorSubtotal,
    exteriorSubtotal,
    grandTotal: round2(materialSubtotal + laborSubtotal + input.additionalCharges),
    quantitySummary: {
      floorAreaSqm: round2(floorArea),
      wallAreaGrossSqm: round2(wallAreaGross),
      wallAreaNetSqm: round2(netWallArea),
      exteriorWallAreaSqm: exteriorWallArea,
      brickCount,
      cementBags,
      sandCft,
      doors: input.doorOpenings.length,
      windows: input.windowOpenings.length,
    },
    notes:
      input.notes?.trim() ||
      'Sample pricing for planning only — bricks, cement, interior and exterior finishes included. Not a contractor quote.',
    fromImageMock: Boolean(input.fromImageMock),
  };
}
