/**
 * 3D Property Viewer models (mobile visualization — not CAD / BIM).
 * Geometry is the source of truth for floor plans + 3D boxes.
 * Materials/furniture are decorations layered on top.
 */

export type HouseViewMode = 'dollhouse' | 'floorplan' | 'walkthrough';

export type HouseFloorKind = 'ground' | 'first' | 'upper' | 'rooftop' | 'exterior';

export type HouseConnectionKind = 'door' | 'corridor' | 'stair' | 'entrance' | 'opening';

export type HouseCapabilityStatus = 'implemented' | 'simulated' | 'planned';

export interface HouseVec2 {
  x: number;
  z: number;
}

export interface HouseRect {
  /** Origin X in metres (plan space). */
  x: number;
  /** Origin Z in metres (plan space). */
  z: number;
  width: number;
  depth: number;
}

export interface HouseOpening {
  id: string;
  kind: 'door' | 'window';
  /** Wall: 0=+Z, 1=+X, 2=-Z, 3=-X relative to room rect. */
  wallIndex: 0 | 1 | 2 | 3;
  /** Offset along wall in metres from wall start. */
  offsetM: number;
  widthM: number;
  heightM: number;
  sillHeightM: number;
}

export interface HouseRoomNode {
  id: string;
  name: string;
  floorId: string;
  /** Optional link to existing project room id (does not duplicate CRUD). */
  linkedProjectRoomId?: string | null;
  footprint: HouseRect;
  ceilingHeightM: number;
  wallColour: string;
  floorColour: string;
  ceilingColour: string;
  openings: HouseOpening[];
  /** Furniture placeholders (footprints) — not GLB meshes. */
  furniture: HouseFurniturePlacement[];
}

export interface HouseFurniturePlacement {
  id: string;
  name: string;
  x: number;
  z: number;
  widthM: number;
  depthM: number;
  rotationDeg: number;
  colour: string;
  /** Sample asset ref for future GLB swap. */
  assetRef?: string | null;
}

export interface HouseFloor {
  id: string;
  name: string;
  kind: HouseFloorKind;
  /** Elevation of this floor's slab in metres. */
  elevationM: number;
  visible: boolean;
  roomIds: string[];
}

export interface HouseConnection {
  id: string;
  kind: HouseConnectionKind;
  fromRoomId: string;
  toRoomId: string;
  label: string;
  /** For stairs: vertical transition. */
  fromFloorId?: string;
  toFloorId?: string;
}

export interface HouseExterior {
  garden: HouseRect;
  parking: HouseRect;
  driveway: HouseRect;
  outdoorSeating?: HouseRect | null;
}

export interface HouseLightingState {
  mode: 'day' | 'night';
  ambient: number;
  artificial: boolean;
  ceilingLights: boolean;
  wallLights: boolean;
}

export interface HouseCameraState {
  mode: HouseViewMode;
  yawDeg: number;
  pitchDeg: number;
  distance: number;
  /** Walkthrough eye position. */
  eyeX: number;
  eyeY: number;
  eyeZ: number;
  activeFloorId: string | null;
  activeRoomId: string | null;
}

export interface HouseProject {
  id: string;
  title: string;
  projectId?: string | null;
  floors: HouseFloor[];
  rooms: HouseRoomNode[];
  connections: HouseConnection[];
  exterior: HouseExterior;
  lighting: HouseLightingState;
  camera: HouseCameraState;
  version: number;
  createdAt: string;
  updatedAt: string;
  /** Honest capability map for UI badges. */
  capabilities: Record<string, HouseCapabilityStatus>;
}

export interface HouseAssetRef {
  id: string;
  kind: 'furniture' | 'door' | 'window' | 'light' | 'material' | 'fixture' | 'plant';
  name: string;
  /** Replaceable sample path / URL — not loaded as GLB yet in Expo Go. */
  sampleUri: string;
  status: HouseCapabilityStatus;
}
