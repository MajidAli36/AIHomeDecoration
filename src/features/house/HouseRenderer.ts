/**
 * Renderer abstraction for 3D Property Viewer (mobile).
 * Current implementation: Expo GL boxes (Expo Go compatible).
 * Future: swap to Three.js / R3F via development build without rewriting data models.
 */
import type { HouseProject, HouseViewMode } from '@/types/house';

export interface HouseRenderCamera {
  mode: HouseViewMode;
  yawDeg: number;
  pitchDeg: number;
  distance: number;
  eyeX: number;
  eyeY: number;
  eyeZ: number;
}

export interface HouseRenderer {
  readonly id: string;
  readonly status: 'implemented' | 'simulated' | 'planned';
  supports(mode: HouseViewMode): boolean;
}

export const ExpoGlHouseRendererMeta: HouseRenderer = {
  id: 'expo-gl-boxes',
  status: 'implemented',
  supports: (mode) => mode === 'dollhouse' || mode === 'walkthrough' || mode === 'floorplan',
};

export function houseBounds(house: HouseProject): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxY = 1;
  for (const room of house.rooms) {
    const floor = house.floors.find((f) => f.id === room.floorId);
    minX = Math.min(minX, room.footprint.x);
    maxX = Math.max(maxX, room.footprint.x + room.footprint.width);
    minZ = Math.min(minZ, room.footprint.z);
    maxZ = Math.max(maxZ, room.footprint.z + room.footprint.depth);
    maxY = Math.max(maxY, (floor?.elevationM ?? 0) + room.ceilingHeightM);
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, maxX: 10, minZ: 0, maxZ: 10, maxY: 3 };
  }
  return { minX, maxX, minZ, maxZ, maxY };
}
