import { ESTIMATE_MARKET_VARIANCE_PERCENT, marketVarianceBand } from '@/constants/estimateVariance';
import { SAMPLE_RATES_PKR } from '@/constants/sampleRates';
import {
  localizedRateCategory,
  localizedRateName,
  localizedRateUnit,
} from '@/services/estimates/types';
import { getRateCard, sampleRatesFromCard } from '@/services/rates/resolveRates';
import type {
  EstimateInput,
  EstimateLaborLine,
  EstimateLineCategory,
  EstimateMaterialLine,
  EstimateQuantitySummary,
  RenovationEstimate,
} from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';
import { createId } from '@/utils/id';
import {
  calculateNetWallArea,
  calculateOpeningArea,
  calculateRectangleArea,
  calculateWallArea,
} from '@/utils/measurements';

export function calculatePaintLitres(
  netWallAreaSqm: number,
  coverageSqmPerLitre: number,
  wastagePercent: number,
): number {
  if (coverageSqmPerLitre <= 0) return 0;
  const withWaste = netWallAreaSqm * (1 + wastagePercent / 100);
  return withWaste / coverageSqmPerLitre;
}

export function calculateFloorTilesSqm(floorAreaSqm: number, wastagePercent: number): number {
  return floorAreaSqm * (1 + wastagePercent / 100);
}

export function calculateWallpaperRolls(
  netWallAreaSqm: number,
  coverageSqmPerRoll: number,
  wastagePercent: number,
): number {
  if (coverageSqmPerRoll <= 0) return 0;
  const withWaste = netWallAreaSqm * (1 + wastagePercent / 100);
  return Math.ceil(withWaste / coverageSqmPerRoll);
}

export function calculateSkirtingMetres(
  widthM: number,
  lengthM: number,
  openings: Array<{ width: number }>,
): number {
  const perimeter = 2 * (widthM + lengthM);
  const openingWidths = openings.reduce((sum, o) => sum + Math.max(0, o.width), 0);
  return Math.max(0, perimeter - openingWidths);
}

export function calculateCurtainWidth(windowWidths: number[], fullnessFactor: number): number {
  const total = windowWidths.reduce((sum, w) => sum + Math.max(0, w), 0);
  return total * Math.max(1, fullnessFactor);
}

/** Sample brick count for wall area (partition). */
export function calculateBrickCount(wallAreaSqm: number, bricksPerSqm: number, wastagePercent: number): number {
  return Math.ceil(wallAreaSqm * bricksPerSqm * (1 + wastagePercent / 100));
}

export function calculateCementBags(
  masonrySqm: number,
  interiorPlasterSqm: number,
  exteriorPlasterSqm: number,
  rates: {
    cementBagsPerSqmMasonry: number;
    cementBagsPerSqmInteriorPlaster: number;
    cementBagsPerSqmExteriorPlaster: number;
  } = SAMPLE_RATES_PKR,
): number {
  return round2(
    masonrySqm * rates.cementBagsPerSqmMasonry +
      interiorPlasterSqm * rates.cementBagsPerSqmInteriorPlaster +
      exteriorPlasterSqm * rates.cementBagsPerSqmExteriorPlaster,
  );
}

export function calculateSteelKg(
  wallAreaSqm: number,
  steelKgPerSqm: number,
  wastagePercent: number,
): number {
  return round2(wallAreaSqm * steelKgPerSqm * (1 + wastagePercent / 100));
}

export function lineTotal(quantity: number, unitPrice: number): number {
  return Math.round(quantity * unitPrice * 100) / 100;
}

function materialLine(
  name: string,
  category: string,
  group: EstimateLineCategory,
  quantity: number,
  unit: string,
  unitPrice: number,
  wastagePercent: number,
): EstimateMaterialLine {
  return {
    id: createId('emat'),
    name,
    category,
    group,
    quantity: round2(quantity),
    unit,
    unitPrice,
    wastagePercent,
    total: lineTotal(quantity, unitPrice),
    isSamplePrice: true,
  };
}

export function buildRenovationEstimate(input: EstimateInput): RenovationEstimate {
  const countryCode = (input.countryCode ?? 'PK') as CountryCode;
  const tier = input.qualityTier ?? 'standard';
  const card = getRateCard(countryCode);
  const rates = sampleRatesFromCard(card, tier);
  const nameOf = (id: string, fallback: string) => localizedRateName(card, id, fallback);
  const unitOf = (id: string, fallback: string) => localizedRateUnit(card, id, fallback);
  const catOf = (id: string, fallback: string) => localizedRateCategory(card, id, fallback);

  const includeStructure = input.includeStructure !== false;
  const includeExterior = input.includeExterior !== false;
  const includeInterior = input.includeInterior !== false;

  const floorArea = calculateRectangleArea(input.roomWidthM, input.roomLengthM);
  const wallAreaGross = calculateWallArea(
    input.roomWidthM,
    input.roomLengthM,
    input.roomHeightM,
  );
  const openings = [...input.doorOpenings, ...input.windowOpenings];
  const netWallArea = calculateNetWallArea(wallAreaGross, openings);
  /** For a single room mock, exterior face ≈ perimeter × height. */
  const exteriorWallArea = round2(2 * (input.roomWidthM + input.roomLengthM) * input.roomHeightM);

  const brickPrice = input.brickPrice ?? rates.brickPerPiece;
  const bricksPerSqm = input.bricksPerSqmWall ?? rates.bricksPerSqmWall;
  const cementBagPrice = input.cementBagPrice ?? rates.cementBag;
  const sandCftPrice = input.sandCftPrice ?? rates.sandCft;
  const bajriCftPrice = input.bajriCftPrice ?? rates.aggregateCft;
  const steelKgPrice = input.steelKgPrice ?? rates.steelKg;
  const interiorPlasterPrice = input.interiorPlasterPricePerSqm ?? rates.interiorPlasterPerSqm;
  const exteriorPlasterPrice = input.exteriorPlasterPricePerSqm ?? rates.exteriorPlasterPerSqm;
  const exteriorPaintPrice = input.exteriorPaintPricePerLitre ?? rates.exteriorPaintPerLitre;
  const exteriorPaintCoverage =
    input.exteriorPaintCoverageSqmPerLitre ?? rates.exteriorPaintCoverageSqmPerLitre;
  const doorInstallPrice = input.doorInstallPrice ?? rates.doorInstallEach;
  const windowInstallPrice = input.windowInstallPrice ?? rates.windowInstallEach;
  const wallPaintPrice = input.wallPaintPricePerLitre || rates.wallPaintPerLitre;
  const floorTilePrice = input.floorTilePricePerSqm || rates.floorTilePerSqm;

  const brickCount = calculateBrickCount(wallAreaGross, bricksPerSqm, input.wastagePercent);
  const cementBags = calculateCementBags(
    includeStructure ? wallAreaGross : 0,
    includeInterior ? netWallArea : 0,
    includeExterior ? exteriorWallArea : 0,
    rates,
  );
  const sandCft = round2(cementBags * rates.sandCftPerCementBag);
  const bajriCft = includeStructure
    ? round2(cementBags * rates.aggregateCftPerCementBag)
    : 0;
  const steelKg = includeStructure
    ? calculateSteelKg(wallAreaGross, rates.steelKgPerSqmWall, input.wastagePercent)
    : 0;

  const paintQty = calculatePaintLitres(
    netWallArea,
    input.paintCoverageSqmPerLitre || rates.paintCoverageSqmPerLitre,
    input.wastagePercent,
  );
  const wallpaperQty = calculateWallpaperRolls(
    netWallArea,
    input.wallpaperCoverageSqmPerRoll || rates.wallpaperCoverageSqmPerRoll,
    input.wastagePercent,
  );
  const floorQty = calculateFloorTilesSqm(floorArea, input.wastagePercent);
  const ceilingQty = floorArea;
  const skirtingQty = calculateSkirtingMetres(
    input.roomWidthM,
    input.roomLengthM,
    input.doorOpenings,
  );
  const curtainQty = calculateCurtainWidth(
    input.windowOpenings.map((w) => w.width),
    input.curtainFullness,
  );
  const exteriorPaintQty = calculatePaintLitres(
    exteriorWallArea,
    exteriorPaintCoverage,
    input.wastagePercent,
  );

  const materials: EstimateMaterialLine[] = [];

  if (includeStructure) {
    materials.push(
      materialLine(
        nameOf('brick', 'Brick'),
        catOf('brick', 'Masonry'),
        'Structure',
        brickCount,
        unitOf('brick', 'pcs'),
        brickPrice,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('cement', 'Cement'),
        catOf('cement', 'Cement'),
        'Structure',
        cementBags,
        unitOf('cement', 'bag'),
        cementBagPrice,
        0,
      ),
      materialLine(
        nameOf('sand', 'Sand'),
        catOf('sand', 'Aggregates'),
        'Structure',
        sandCft,
        unitOf('sand', 'cft'),
        sandCftPrice,
        0,
      ),
      materialLine(
        nameOf('bajri', 'Aggregate'),
        catOf('bajri', 'Aggregates'),
        'Structure',
        bajriCft,
        unitOf('bajri', 'cft'),
        bajriCftPrice,
        0,
      ),
      materialLine(
        nameOf('steel_g60', nameOf('steel_g40', 'Steel')),
        catOf('steel_g60', 'Steel'),
        'Structure',
        steelKg,
        unitOf('steel_g60', 'kg'),
        steelKgPrice,
        input.wastagePercent,
      ),
    );
  }

  if (includeInterior) {
    materials.push(
      materialLine(
        nameOf('interior_plaster', 'Interior plaster'),
        catOf('interior_plaster', 'Plaster'),
        'Interior',
        netWallArea * (1 + input.wastagePercent / 100),
        unitOf('interior_plaster', 'sqm'),
        interiorPlasterPrice,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('wall_paint', 'Wall paint'),
        catOf('wall_paint', 'Paint'),
        'Interior',
        paintQty,
        unitOf('wall_paint', 'litre'),
        wallPaintPrice,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('wallpaper', 'Wallpaper'),
        catOf('wallpaper', 'Wall covering'),
        'Interior',
        wallpaperQty,
        unitOf('wallpaper', 'roll'),
        input.wallpaperPricePerRoll || rates.wallpaperPerRoll,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('floor_tile', 'Floor tiles'),
        catOf('floor_tile', 'Tiles'),
        'Interior',
        floorQty,
        unitOf('floor_tile', 'sqm'),
        floorTilePrice,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('ceiling', 'Ceiling finish'),
        catOf('ceiling', 'Ceiling'),
        'Interior',
        ceilingQty,
        unitOf('ceiling', 'sqm'),
        input.ceilingPricePerSqm || rates.ceilingPerSqm,
        0,
      ),
      materialLine(
        nameOf('skirting', 'Skirting'),
        catOf('skirting', 'Trim'),
        'Interior',
        skirtingQty,
        unitOf('skirting', 'm'),
        input.skirtingPricePerMeter || rates.skirtingPerMeter,
        0,
      ),
      materialLine(
        nameOf('curtain', 'Curtains'),
        catOf('curtain', 'Soft furnishings'),
        'Interior',
        curtainQty,
        unitOf('curtain', 'm width'),
        input.curtainPricePerMeterWidth || rates.curtainPerMeterWidth,
        0,
      ),
    );
  }

  if (includeExterior) {
    materials.push(
      materialLine(
        nameOf('exterior_plaster', 'Exterior plaster'),
        catOf('exterior_plaster', 'Plaster'),
        'Exterior',
        exteriorWallArea * (1 + input.wastagePercent / 100),
        unitOf('exterior_plaster', 'sqm'),
        exteriorPlasterPrice,
        input.wastagePercent,
      ),
      materialLine(
        nameOf('exterior_paint', 'Exterior paint'),
        catOf('exterior_paint', 'Paint'),
        'Exterior',
        exteriorPaintQty,
        unitOf('exterior_paint', 'litre'),
        exteriorPaintPrice,
        input.wastagePercent,
      ),
    );
  }

  if (input.doorOpenings.length > 0) {
    materials.push(
      materialLine(
        nameOf('door_install', 'Door installation'),
        catOf('door_install', 'Openings'),
        'Openings',
        input.doorOpenings.length,
        unitOf('door_install', 'pcs'),
        doorInstallPrice,
        0,
      ),
    );
  }
  if (input.windowOpenings.length > 0) {
    materials.push(
      materialLine(
        nameOf('window_install', 'Window installation'),
        catOf('window_install', 'Openings'),
        'Openings',
        input.windowOpenings.length,
        unitOf('window_install', 'pcs'),
        windowInstallPrice,
        0,
      ),
    );
  }

  const masonryHours = round2(wallAreaGross * rates.laborHoursPerSqmWall);
  const finishHours = round2(
    (includeInterior ? netWallArea + floorArea : 0) * rates.laborHoursPerSqmFinish +
      (includeExterior ? exteriorWallArea * rates.laborHoursPerSqmFinish * 0.6 : 0),
  );
  const generalHours = input.laborHours;
  const finisherRate = input.laborHourlyRate || rates.laborFinisherPerHour;

  const labor: EstimateLaborLine[] = [
    {
      id: createId('elab'),
      description: nameOf('labour_mason', 'Masonry labour'),
      group: 'Labour',
      hours: masonryHours,
      hourlyRate: rates.laborMasonPerHour,
      total: lineTotal(masonryHours, rates.laborMasonPerHour),
      isSamplePrice: true,
    },
    {
      id: createId('elab'),
      description: nameOf('labour_finisher', 'Finishing labour'),
      group: 'Labour',
      hours: finishHours,
      hourlyRate: finisherRate,
      total: lineTotal(finishHours, finisherRate),
      isSamplePrice: true,
    },
    {
      id: createId('elab'),
      description: nameOf('labour_helper', 'General labour'),
      group: 'Labour',
      hours: generalHours,
      hourlyRate: finisherRate,
      total: lineTotal(generalHours, finisherRate),
      isSamplePrice: true,
    },
  ];

  const materialSubtotal = round2(materials.reduce((sum, m) => sum + m.total, 0));
  const laborSubtotal = round2(labor.reduce((sum, l) => sum + l.total, 0));
  const structureSubtotal = round2(
    materials.filter((m) => m.group === 'Structure').reduce((s, m) => s + m.total, 0),
  );
  const interiorSubtotal = round2(
    materials.filter((m) => m.group === 'Interior').reduce((s, m) => s + m.total, 0),
  );
  const exteriorSubtotal = round2(
    materials.filter((m) => m.group === 'Exterior').reduce((s, m) => s + m.total, 0),
  );
  const grandTotal = round2(materialSubtotal + laborSubtotal + input.additionalCharges);
  const variance = marketVarianceBand(grandTotal, ESTIMATE_MARKET_VARIANCE_PERCENT);
  const stamp = new Date().toISOString();

  const quantitySummary: EstimateQuantitySummary = {
    floorAreaSqm: round2(floorArea),
    wallAreaGrossSqm: round2(wallAreaGross),
    wallAreaNetSqm: round2(netWallArea),
    exteriorWallAreaSqm: exteriorWallArea,
    brickCount,
    cementBags,
    sandCft,
    bajriCft,
    steelKg,
    doors: input.doorOpenings.length,
    windows: input.windowOpenings.length,
  };

  return {
    id: createId('est'),
    projectId: input.projectId,
    roomId: input.roomId,
    title: input.title.trim() || 'Room estimate',
    currency: input.currency || card.currency,
    countryCode: card.countryCode,
    countryLabel: card.countryLabel,
    qualityTier: tier,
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
    grandTotal,
    variancePercent: variance.percent,
    grandTotalLow: variance.low,
    grandTotalHigh: variance.high,
    quantitySummary,
    quantityLabels: card.quantityLabels,
    scopeLabels: card.scopeLabels,
    notes:
      input.notes?.trim() ||
      `${card.countryLabel} sample rates (${tier}) · expect about ±${variance.percent}% vs local quotes. Not a contractor bid.`,
    fromImageMock: input.fromImageMock,
    createdAt: stamp,
    updatedAt: stamp,
  };
}

/** Quick live preview from room dimensions (no persistence). */
export function previewRoomCost(input: {
  projectId?: string;
  roomId?: string;
  title?: string;
  currency?: 'PKR' | 'USD' | 'AED' | 'GBP' | 'EUR';
  countryCode?: string;
  qualityTier?: EstimateInput['qualityTier'];
  roomWidthM: number;
  roomLengthM: number;
  roomHeightM: number;
  doorOpenings?: Array<{ width: number; height: number }>;
  windowOpenings?: Array<{ width: number; height: number }>;
  fromImageMock?: boolean;
}): RenovationEstimate {
  const countryCode = (input.countryCode ?? 'PK') as CountryCode;
  const tier = input.qualityTier ?? 'standard';
  const card = getRateCard(countryCode);
  const rates = sampleRatesFromCard(card, tier);

  return buildRenovationEstimate({
    projectId: input.projectId ?? 'preview',
    roomId: input.roomId ?? 'preview',
    title: input.title ?? 'Room cost preview',
    currency: input.currency ?? card.currency,
    countryCode,
    qualityTier: tier,
    roomWidthM: input.roomWidthM,
    roomLengthM: input.roomLengthM,
    roomHeightM: input.roomHeightM,
    doorOpenings: input.doorOpenings ?? [{ width: 0.9, height: 2.1 }],
    windowOpenings: input.windowOpenings ?? [{ width: 1.2, height: 1.4 }],
    wastagePercent: rates.wastagePercent,
    curtainFullness: 2,
    wallPaintPricePerLitre: rates.wallPaintPerLitre,
    paintCoverageSqmPerLitre: rates.paintCoverageSqmPerLitre,
    wallpaperPricePerRoll: rates.wallpaperPerRoll,
    wallpaperCoverageSqmPerRoll: rates.wallpaperCoverageSqmPerRoll,
    floorTilePricePerSqm: rates.floorTilePerSqm,
    ceilingPricePerSqm: rates.ceilingPerSqm,
    skirtingPricePerMeter: rates.skirtingPerMeter,
    curtainPricePerMeterWidth: rates.curtainPerMeterWidth,
    laborHourlyRate: rates.laborFinisherPerHour,
    laborHours: 24,
    additionalCharges: rates.additionalCharges,
    includeStructure: true,
    includeInterior: true,
    includeExterior: true,
    fromImageMock: input.fromImageMock,
    notes: input.fromImageMock
      ? 'Simulated estimate from room photo / scan dimensions — not computer vision of materials.'
      : undefined,
  });
}

export function openingAreaTotal(openings: Array<{ width: number; height: number }>): number {
  return openings.reduce(
    (sum, opening) => sum + calculateOpeningArea(opening.width, opening.height),
    0,
  );
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
