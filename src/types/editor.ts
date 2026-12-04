import type { PaintZone, PlacedFixture, WallId } from './fixture';

export type EditorTool =
  | 'select'
  | 'wall'
  | 'floor'
  | 'ceiling'
  | 'furniture'
  | 'lighting'
  | 'fixtures'
  | 'rotate';

export interface PlacedFurniture {
  id: string;
  furnitureId: string;
  name: string;
  /** Plan-space position in metres from room origin. */
  x: number;
  z: number;
  rotationDeg: number;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  colour: string;
}

export interface EditorSurfaceMaterials {
  wallColour: string;
  wallMaterialId?: string | null;
  floorColour: string;
  floorMaterialId?: string | null;
  ceilingColour: string;
  ceilingMaterialId?: string | null;
  lighting: 'ambient' | 'cove' | 'recessed' | 'pendant';
}

export interface EditorSceneState {
  roomId: string;
  projectId: string;
  roomWidthM: number;
  roomLengthM: number;
  roomHeightM: number;
  surfaces: EditorSurfaceMaterials;
  furniture: PlacedFurniture[];
  fixtures: PlacedFixture[];
  paintZones: PaintZone[];
  selectedFurnitureId: string | null;
  selectedFixtureId: string | null;
  activeWall: WallId;
  activeTool: EditorTool;
  updatedAt: string;
}

export type { PaintZone, PlacedFixture, WallId };
