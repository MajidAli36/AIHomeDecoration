import type { Estimate, Prisma } from '@prisma/client';

type LeanPhoto = {
  id: string;
  uri: string;
  source: string;
  createdAt: Date;
};

type LeanRoom = {
  id: string;
  projectId: string;
  name: string;
  roomType: string;
  width: number;
  length: number;
  height: number;
  unit: string;
  notes: string;
  measurements: Prisma.JsonValue | null;
  scanId: string | null;
  createdAt: Date;
  updatedAt: Date;
  photos: LeanPhoto[];
};

type LeanProject = {
  id: string;
  title: string;
  description: string;
  propertyType: string;
  location: string;
  status: string;
  coverUri: string | null;
  photoUris: string[];
  createdAt: Date;
  updatedAt: Date;
  rooms: LeanRoom[];
};

export function mapRoom(room: LeanRoom) {
  return {
    id: room.id,
    projectId: room.projectId,
    name: room.name,
    roomType: room.roomType,
    width: room.width,
    length: room.length,
    height: room.height,
    unit: room.unit,
    notes: room.notes,
    photos: room.photos.map((p) => ({
      id: p.id,
      uri: p.uri,
      createdAt: p.createdAt.toISOString(),
      source: p.source as 'gallery' | 'camera',
    })),
    measurements: room.measurements ?? undefined,
    scanId: room.scanId,
    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
  };
}

export function mapProject(project: LeanProject) {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    propertyType: project.propertyType,
    location: project.location,
    status: project.status,
    coverUri: project.coverUri,
    photoUris: project.photoUris,
    rooms: project.rooms.map(mapRoom),
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export type EstimateMappedRow = {
  id: string;
  projectId: string;
  roomId: string;
  title: string;
  currency: string;
  countryCode: string;
  countryLabel: string | null;
  qualityTier: string;
  wastagePercent: number;
  curtainFullness: number;
  materials?: Estimate['materials'];
  labor?: Estimate['labor'];
  additionalCharges: number;
  materialSubtotal: number;
  laborSubtotal: number;
  structureSubtotal: number;
  interiorSubtotal: number;
  exteriorSubtotal: number;
  grandTotal: number;
  variancePercent: number;
  grandTotalLow: number | null;
  grandTotalHigh: number | null;
  quantitySummary: Prisma.JsonValue | null;
  quantityLabels: Prisma.JsonValue | null;
  scopeLabels: Prisma.JsonValue | null;
  notes: string;
  fromImageMock: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export function mapEstimate(estimate: EstimateMappedRow) {
  return {
    id: estimate.id,
    projectId: estimate.projectId,
    roomId: estimate.roomId,
    title: estimate.title,
    currency: estimate.currency,
    countryCode: estimate.countryCode,
    countryLabel: estimate.countryLabel,
    qualityTier: estimate.qualityTier,
    wastagePercent: estimate.wastagePercent,
    curtainFullness: estimate.curtainFullness,
    materials: estimate.materials ?? [],
    labor: estimate.labor ?? [],
    additionalCharges: estimate.additionalCharges,
    materialSubtotal: estimate.materialSubtotal,
    laborSubtotal: estimate.laborSubtotal,
    structureSubtotal: estimate.structureSubtotal,
    interiorSubtotal: estimate.interiorSubtotal,
    exteriorSubtotal: estimate.exteriorSubtotal,
    grandTotal: estimate.grandTotal,
    variancePercent: estimate.variancePercent,
    grandTotalLow: estimate.grandTotalLow,
    grandTotalHigh: estimate.grandTotalHigh,
    quantitySummary: estimate.quantitySummary,
    quantityLabels: estimate.quantityLabels,
    scopeLabels: estimate.scopeLabels,
    notes: estimate.notes,
    fromImageMock: estimate.fromImageMock,
    createdAt: estimate.createdAt.toISOString(),
    updatedAt: estimate.updatedAt.toISOString(),
  };
}

/** List projection — skips heavy JSON line items (fetch detail for full lines). */
export const estimateListSelect = {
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
} as const;

export const designListSelect = {
  id: true,
  roomId: true,
  projectId: true,
  styleId: true,
  status: true,
  resultUrl: true,
  saved: true,
  inputJson: true,
  createdAt: true,
  updatedAt: true,
} as const;
