/** Display currencies. Catalogue sample amounts are authored in PKR. */
export type AppCurrency = 'PKR' | 'USD' | 'AED' | 'GBP' | 'EUR';
export type EstimateCurrency = AppCurrency;
export type EstimateQualityTier = 'economy' | 'standard' | 'premium';
export type EstimateCityId = 'lahore' | 'karachi' | 'islamabad' | 'other';

export type EstimateLineCategory =
  | 'Structure'
  | 'Interior'
  | 'Exterior'
  | 'Openings'
  | 'Finishes'
  | 'Labour'
  | 'Other';

export interface EstimateMaterialLine {
  id: string;
  name: string;
  category: string;
  /** High-level grouping for UI sections. */
  group: EstimateLineCategory;
  quantity: number;
  unit: string;
  unitPrice: number;
  wastagePercent: number;
  total: number;
  isSamplePrice: true;
}

export interface EstimateLaborLine {
  id: string;
  description: string;
  group: EstimateLineCategory;
  hours: number;
  hourlyRate: number;
  total: number;
  isSamplePrice: true;
}

export interface EstimateQuantitySummary {
  floorAreaSqm: number;
  wallAreaGrossSqm: number;
  wallAreaNetSqm: number;
  exteriorWallAreaSqm: number;
  brickCount: number;
  cementBags: number;
  sandCft: number;
  bajriCft: number;
  steelKg: number;
  doors: number;
  windows: number;
}

export interface RenovationEstimate {
  id: string;
  projectId: string;
  roomId: string;
  title: string;
  currency: EstimateCurrency;
  /** Country rate book used for localized names + unit prices. */
  countryCode?: string;
  countryLabel?: string;
  qualityTier?: EstimateQualityTier;
  wastagePercent: number;
  curtainFullness: number;
  materials: EstimateMaterialLine[];
  labor: EstimateLaborLine[];
  additionalCharges: number;
  materialSubtotal: number;
  laborSubtotal: number;
  structureSubtotal: number;
  interiorSubtotal: number;
  exteriorSubtotal: number;
  grandTotal: number;
  /** Mid estimate ± market variance (default 5%). */
  variancePercent?: number;
  grandTotalLow?: number;
  grandTotalHigh?: number;
  quantitySummary: EstimateQuantitySummary;
  /** Localized labels for quantity chips (country-specific wording). */
  quantityLabels?: {
    brick: string;
    cement: string;
    sand: string;
    aggregate: string;
    steel: string;
  };
  scopeLabels?: {
    structure: string;
    interior: string;
    exterior: string;
    labour: string;
  };
  notes: string;
  /** True when generated from photo / scan mock path. */
  fromImageMock?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EstimateInput {
  projectId: string;
  roomId: string;
  title: string;
  currency: EstimateCurrency;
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
  /** Country rate book — defaults to PK / standard. City is not used for rates. */
  countryCode?: string;
  qualityTier?: EstimateQualityTier;
  /** Construction / exterior sample rates (optional — defaults from rate card). */
  brickPrice?: number;
  bricksPerSqmWall?: number;
  cementBagPrice?: number;
  sandCftPrice?: number;
  bajriCftPrice?: number;
  steelKgPrice?: number;
  interiorPlasterPricePerSqm?: number;
  exteriorPlasterPricePerSqm?: number;
  exteriorPaintPricePerLitre?: number;
  exteriorPaintCoverageSqmPerLitre?: number;
  doorInstallPrice?: number;
  windowInstallPrice?: number;
  includeStructure?: boolean;
  includeExterior?: boolean;
  includeInterior?: boolean;
  fromImageMock?: boolean;
  notes?: string;
}
