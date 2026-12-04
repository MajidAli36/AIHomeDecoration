export type LinearUnit = 'm' | 'cm' | 'ft' | 'in';
/** Display / conversion area units. Marla size is preference-driven (225 or 272.25 sq ft). */
export type AreaUnit = 'm2' | 'ft2' | 'marla' | 'kanal';

/** Pakistan marla standards (sq ft per marla). 1 kanal = 20 marla. */
export type MarlaStandardSqFt = 225 | 272.25;
export type MeasurementSource = 'scan' | 'manual' | 'calculated';
export type VerificationStatus = 'estimated' | 'verified';

export interface MeasurementValue {
  id: string;
  label: string;
  /** Value stored in metres (linear) or square metres (area). */
  originalValue: number;
  verifiedValue: number;
  source: MeasurementSource;
  confidence: number;
  status: VerificationStatus;
  kind: 'linear' | 'area';
}

export type WallFaceId = 'north' | 'south' | 'east' | 'west';

export interface OpeningMeasurement {
  id: string;
  type: 'door' | 'window';
  width: number;
  height: number;
  /** Optional wall this opening sits on (mock scan). */
  wallId?: WallFaceId;
  source: MeasurementSource;
  confidence: number;
  status: VerificationStatus;
}

/** Per-wall linear + area breakdown from simulated (or future AR) scan. */
export interface WallMeasurement {
  id: WallFaceId;
  label: string;
  lengthM: number;
  heightM: number;
  grossAreaM2: number;
  netAreaM2: number;
  openingCount: number;
  confidence: number;
  source: MeasurementSource;
  status: VerificationStatus;
}

export interface MeasurementSet {
  id: string;
  roomId: string;
  wallWidth: number;
  wallHeight: number;
  /** Scanned room length (depth) in metres when available. */
  wallLength?: number;
  wallArea: number;
  floorArea: number;
  ceilingArea: number;
  walls?: WallMeasurement[];
  openings: OpeningMeasurement[];
  items: MeasurementValue[];
  displayUnit: LinearUnit;
  verified: boolean;
  updatedAt: string;
  isSimulated?: boolean;
}
