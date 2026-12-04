import type { MeasurementSet, WallMeasurement } from '@/types/measurement';
import { createId } from '@/utils/id';
import {
  calculateNetWallArea,
  calculateRectangleArea,
  calculateWallArea,
} from '@/utils/measurements';

import type {
  RoomScanningService,
  ScanProgress,
  ScanResult,
  ScanSurface,
} from './RoomScanningService';

const STEPS: Array<{ surface: ScanSurface; message: string }> = [
  { surface: 'walls', message: 'Move slowly around the room to capture walls.' },
  { surface: 'floor', message: 'Point the camera downward to capture the floor.' },
  { surface: 'ceiling', message: 'Tilt upward to capture the ceiling.' },
  { surface: 'doors', message: 'Frame door openings clearly.' },
  { surface: 'windows', message: 'Frame window openings clearly.' },
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildSimulatedMeasurements(
  roomId: string,
  widthM: number,
  lengthM: number,
  heightM: number,
): MeasurementSet {
  // Add slight mock noise so scanned values differ from manual entry.
  const jitter = (value: number) => value * (0.97 + Math.random() * 0.06);
  const w = jitter(widthM);
  const l = jitter(lengthM);
  const h = jitter(heightM);
  const floorArea = calculateRectangleArea(w, l);
  const wallArea = calculateWallArea(w, l, h);

  const openings = [
    {
      id: createId('opening'),
      type: 'door' as const,
      width: 0.9,
      height: 2.1,
      wallId: 'south' as const,
      source: 'scan' as const,
      confidence: 0.72,
      status: 'estimated' as const,
    },
    {
      id: createId('opening'),
      type: 'window' as const,
      width: 1.2,
      height: 1.35,
      wallId: 'north' as const,
      source: 'scan' as const,
      confidence: 0.68,
      status: 'estimated' as const,
    },
    {
      id: createId('opening'),
      type: 'window' as const,
      width: 0.9,
      height: 1.2,
      wallId: 'east' as const,
      source: 'scan' as const,
      confidence: 0.65,
      status: 'estimated' as const,
    },
  ];

  const wallDefs: Array<{ id: WallMeasurement['id']; label: string; lengthM: number }> = [
    { id: 'north', label: 'North wall', lengthM: w },
    { id: 'south', label: 'South wall', lengthM: w },
    { id: 'east', label: 'East wall', lengthM: l },
    { id: 'west', label: 'West wall', lengthM: l },
  ];

  const walls: WallMeasurement[] = wallDefs.map((wall) => {
    const gross = wall.lengthM * h;
    const wallOpenings = openings.filter((o) => o.wallId === wall.id);
    const openingArea = wallOpenings.reduce((sum, o) => sum + o.width * o.height, 0);
    return {
      id: wall.id,
      label: wall.label,
      lengthM: wall.lengthM,
      heightM: h,
      grossAreaM2: gross,
      netAreaM2: Math.max(0, gross - openingArea),
      openingCount: wallOpenings.length,
      confidence: 0.7,
      source: 'scan',
      status: 'estimated',
    };
  });

  const netWall = calculateNetWallArea(wallArea, openings);
  const stamp = new Date().toISOString();

  return {
    id: createId('meas'),
    roomId,
    wallWidth: w,
    wallLength: l,
    wallHeight: h,
    wallArea: netWall,
    floorArea,
    ceilingArea: floorArea,
    walls,
    openings,
    items: [
      {
        id: createId('mv'),
        label: 'Scanned width',
        originalValue: w,
        verifiedValue: w,
        source: 'scan',
        confidence: 0.74,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Scanned length',
        originalValue: l,
        verifiedValue: l,
        source: 'scan',
        confidence: 0.71,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Scanned height',
        originalValue: h,
        verifiedValue: h,
        source: 'scan',
        confidence: 0.69,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Floor area',
        originalValue: floorArea,
        verifiedValue: floorArea,
        source: 'calculated',
        confidence: 0.7,
        status: 'estimated',
        kind: 'area',
      },
      {
        id: createId('mv'),
        label: 'Ceiling area',
        originalValue: floorArea,
        verifiedValue: floorArea,
        source: 'calculated',
        confidence: 0.7,
        status: 'estimated',
        kind: 'area',
      },
      {
        id: createId('mv'),
        label: 'Net wall area',
        originalValue: netWall,
        verifiedValue: netWall,
        source: 'calculated',
        confidence: 0.66,
        status: 'estimated',
        kind: 'area',
      },
      ...walls.map((wall) => ({
        id: createId('mv'),
        label: `${wall.label} length`,
        originalValue: wall.lengthM,
        verifiedValue: wall.lengthM,
        source: 'scan' as const,
        confidence: wall.confidence,
        status: 'estimated' as const,
        kind: 'linear' as const,
      })),
    ],
    displayUnit: 'm',
    verified: false,
    updatedAt: stamp,
    isSimulated: true,
  };
}

/** Client-side simulated scan (Expo Go has no metric AR). */
export const roomScanningService: RoomScanningService = {
  async isSupported() {
    return true;
  },

  async startSimulatedScan({ roomId, widthM, lengthM, heightM, onProgress }) {
    for (let i = 0; i < STEPS.length; i += 1) {
      const step = STEPS[i]!;
      const progress: ScanProgress = {
        step: i + 1,
        totalSteps: STEPS.length,
        currentSurface: step.surface,
        message: step.message,
        percent: (i + 1) / STEPS.length,
      };
      onProgress?.(progress);
      await delay(550);
    }

    const result: ScanResult = {
      scanId: createId('scan'),
      simulated: true,
      unsupportedDevice: false,
      surfacesDetected: STEPS.map((s) => s.surface),
      measurements: buildSimulatedMeasurements(roomId, widthM, lengthM, heightM),
      notes:
        'Simulated scan only. Accurate ARKit/ARCore measurement requires a future native development build.',
    };
    return result;
  },
};

/** @deprecated Use roomScanningService */
export const MockRoomScanningService = roomScanningService;

/** Placeholder interface export for future native implementation. */
export type NativeRoomScanningService = RoomScanningService;
