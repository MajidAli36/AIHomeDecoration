export type FixtureCategory = 'electrical' | 'controls' | 'decor' | 'drawing';

export type WallId = 'north' | 'south' | 'east' | 'west';

export const WALL_IDS: WallId[] = ['north', 'south', 'east', 'west'];

export const WALL_LABELS: Record<WallId, string> = {
  north: 'North wall',
  south: 'South wall',
  east: 'East wall',
  west: 'West wall',
};

export interface FixtureCatalogueItem {
  id: string;
  name: string;
  category: FixtureCategory;
  /** Default width on wall elevation (cm). */
  widthCm: number;
  /** Default height on wall elevation (cm). */
  heightCm: number;
  colour: string;
  /** Short badge for list cards. */
  badge: string;
  description: string;
  isMock?: boolean;
}

export interface PlacedFixture {
  id: string;
  fixtureId: string;
  name: string;
  category: FixtureCategory;
  wall: WallId;
  /** Horizontal position along wall (0–1). */
  u: number;
  /** Vertical position from floor (0–1). */
  v: number;
  widthCm: number;
  heightCm: number;
  colour: string;
  badge: string;
}

export interface PaintZone {
  id: string;
  wall: WallId;
  colour: string;
  materialId?: string | null;
  materialName?: string | null;
  label: string;
}
