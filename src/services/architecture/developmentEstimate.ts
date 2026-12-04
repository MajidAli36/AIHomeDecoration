import type { ArchitectureBuilding, ArchitectureDevelopment, ArchitectureRoom } from '@/types/architecture';

/**
 * Sample-price rollups for Property & Project Studio.
 * Labels are illustrative only — not market quotes.
 *
 * Separate from the room renovation engine in `src/utils/estimates.ts`
 * (bricks/cement/finishes). Do not merge the two without an explicit product decision.
 */

export interface SampleLineItem {
  id: string;
  label: string;
  quantityLabel: string;
  sampleAmountPkr: number;
}

export interface DevelopmentSampleEstimate {
  developmentId: string;
  currency: 'PKR';
  isSamplePricing: true;
  disclaimer: string;
  lines: SampleLineItem[];
  roomSubtotalPkr: number;
  exteriorSamplePkr: number;
  landscapeSamplePkr: number;
  totalSamplePkr: number;
}

const SAMPLE_PER_SQM = 4500;

function roomArea(room: ArchitectureRoom): number {
  return Math.max(0.1, room.widthM * room.depthM);
}

function buildingLines(building: ArchitectureBuilding): SampleLineItem[] {
  return building.rooms.map((room) => {
    const area = roomArea(room);
    return {
      id: room.id,
      label: `${building.name} · ${room.name}`,
      quantityLabel: `${area.toFixed(1)} m² (sample)`,
      sampleAmountPkr: Math.round(area * SAMPLE_PER_SQM),
    };
  });
}

export function estimateDevelopment(development: ArchitectureDevelopment): DevelopmentSampleEstimate {
  const lines = development.buildings.flatMap(buildingLines);
  const roomSubtotalPkr = lines.reduce((sum, line) => sum + line.sampleAmountPkr, 0);
  const exteriorSamplePkr = Math.round(roomSubtotalPkr * 0.12);
  const landscapeSamplePkr = Math.round(roomSubtotalPkr * 0.05);
  const totalSamplePkr = roomSubtotalPkr + exteriorSamplePkr + landscapeSamplePkr;

  return {
    developmentId: development.id,
    currency: 'PKR',
    isSamplePricing: true,
    disclaimer:
      'Sample pricing for planning visuals only — not a contractor quote or certified quantity survey.',
    lines: [
      ...lines,
      {
        id: 'exterior',
        label: 'Exterior work (sample rollup)',
        quantityLabel: '12% of interior sample',
        sampleAmountPkr: exteriorSamplePkr,
      },
      {
        id: 'landscape',
        label: 'Landscape work (sample rollup)',
        quantityLabel: '5% of interior sample',
        sampleAmountPkr: landscapeSamplePkr,
      },
    ],
    roomSubtotalPkr,
    exteriorSamplePkr,
    landscapeSamplePkr,
    totalSamplePkr,
  };
}
