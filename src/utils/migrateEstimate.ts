import { ESTIMATE_MARKET_VARIANCE_PERCENT, marketVarianceBand } from '@/constants/estimateVariance';
import type { RenovationEstimate } from '@/types/estimate';

/** Loose shape for pre-v2 AsyncStorage estimates. */
export type LegacyEstimate = {
  id: string;
  projectId?: string;
  roomId?: string;
  title?: string;
  currency?: RenovationEstimate['currency'];
  wastagePercent?: number;
  curtainFullness?: number;
  materials?: Array<{
    id: string;
    name: string;
    category?: string;
    group?: RenovationEstimate['materials'][number]['group'];
    quantity?: number;
    unit?: string;
    unitPrice?: number;
    wastagePercent?: number;
    total?: number;
  }>;
  labor?: Array<{
    id: string;
    description: string;
    group?: RenovationEstimate['labor'][number]['group'];
    hours?: number;
    hourlyRate?: number;
    total?: number;
  }>;
  additionalCharges?: number;
  materialSubtotal?: number;
  laborSubtotal?: number;
  structureSubtotal?: number;
  interiorSubtotal?: number;
  exteriorSubtotal?: number;
  grandTotal?: number;
  quantitySummary?: Partial<RenovationEstimate['quantitySummary']>;
  notes?: string;
  fromImageMock?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

/** Upgrade old saved estimates missing quantitySummary / group. Never throws. */
export function migrateEstimate(raw: LegacyEstimate): RenovationEstimate {
  const materials = (raw.materials ?? []).map((m) => ({
    id: m.id,
    name: m.name,
    category: m.category ?? 'Other',
    group: (m.group as RenovationEstimate['materials'][number]['group']) ?? 'Other',
    quantity: m.quantity ?? 0,
    unit: m.unit ?? 'pcs',
    unitPrice: m.unitPrice ?? 0,
    wastagePercent: m.wastagePercent ?? 0,
    total: m.total ?? 0,
    isSamplePrice: true as const,
  }));

  const labor = (raw.labor ?? []).map((l) => ({
    id: l.id,
    description: l.description,
    group: (l.group as RenovationEstimate['labor'][number]['group']) ?? 'Labour',
    hours: l.hours ?? 0,
    hourlyRate: l.hourlyRate ?? 0,
    total: l.total ?? 0,
    isSamplePrice: true as const,
  }));

  const materialSubtotal =
    raw.materialSubtotal ?? materials.reduce((s, m) => s + m.total, 0);
  const laborSubtotal = raw.laborSubtotal ?? labor.reduce((s, l) => s + l.total, 0);
  const additionalCharges = raw.additionalCharges ?? 0;
  const grandTotal = raw.grandTotal ?? materialSubtotal + laborSubtotal + additionalCharges;
  const variance = marketVarianceBand(grandTotal, ESTIMATE_MARKET_VARIANCE_PERCENT);

  return {
    id: raw.id,
    projectId: raw.projectId ?? '',
    roomId: raw.roomId ?? '',
    title: raw.title ?? 'Estimate',
    currency: raw.currency ?? 'PKR',
    wastagePercent: raw.wastagePercent ?? 10,
    curtainFullness: raw.curtainFullness ?? 2,
    materials,
    labor,
    additionalCharges,
    materialSubtotal,
    laborSubtotal,
    structureSubtotal:
      raw.structureSubtotal ??
      materials.filter((m) => m.group === 'Structure').reduce((s, m) => s + m.total, 0),
    interiorSubtotal:
      raw.interiorSubtotal ??
      materials.filter((m) => m.group === 'Interior').reduce((s, m) => s + m.total, 0),
    exteriorSubtotal:
      raw.exteriorSubtotal ??
      materials.filter((m) => m.group === 'Exterior').reduce((s, m) => s + m.total, 0),
    grandTotal,
    variancePercent: variance.percent,
    grandTotalLow: variance.low,
    grandTotalHigh: variance.high,
    quantitySummary: {
      floorAreaSqm: raw.quantitySummary?.floorAreaSqm ?? 0,
      wallAreaGrossSqm: raw.quantitySummary?.wallAreaGrossSqm ?? 0,
      wallAreaNetSqm: raw.quantitySummary?.wallAreaNetSqm ?? 0,
      exteriorWallAreaSqm: raw.quantitySummary?.exteriorWallAreaSqm ?? 0,
      brickCount: raw.quantitySummary?.brickCount ?? 0,
      cementBags: raw.quantitySummary?.cementBags ?? 0,
      sandCft: raw.quantitySummary?.sandCft ?? 0,
      bajriCft: raw.quantitySummary?.bajriCft ?? 0,
      steelKg: raw.quantitySummary?.steelKg ?? 0,
      doors: raw.quantitySummary?.doors ?? 0,
      windows: raw.quantitySummary?.windows ?? 0,
    },
    notes: raw.notes ?? 'Sample pricing — migrated from an older save.',
    fromImageMock: raw.fromImageMock,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}
