/**
 * Property & Project Studio hierarchy (mobile V1 + future web/backend ready).
 * Development → Site → Building → Floor → Zone → Room/Space
 * Materials/furniture remain decorations; geometry is separate.
 */

export type IndustryCategoryId =
  | 'residential'
  | 'healthcare'
  | 'fitness'
  | 'retail'
  | 'hospitality'
  | 'education'
  | 'office'
  | 'industrial'
  | 'public'
  | 'transport'
  | 'religious'
  | 'entertainment'
  | 'technical'
  | 'mixed_use'
  | 'landscape';

export type CapabilityStatus = 'implemented' | 'simulated' | 'planned';

export interface SpaceTemplate {
  id: string;
  name: string;
  suggestedWidthM: number;
  suggestedDepthM: number;
  suggestedHeightM: number;
  notes?: string;
}

export interface BuildingTypeTemplate {
  id: string;
  categoryId: IndustryCategoryId;
  name: string;
  description: string;
  suggestedFloors: number;
  spaces: SpaceTemplate[];
  materialHints: string[];
  furnitureHints: string[];
  lightingHints: string[];
  disclaimer: string;
}

export interface IndustryCategory {
  id: IndustryCategoryId;
  name: string;
  studioLabel: string;
  description: string;
  icon: string;
  propertyTypes: string[];
  disclaimer?: string;
}

export interface ArchitectureRoom {
  id: string;
  zoneId: string;
  floorId: string;
  buildingId: string;
  name: string;
  spaceType: string;
  widthM: number;
  depthM: number;
  heightM: number;
  wallColour: string;
  floorColour: string;
  ceilingColour: string;
  /** Optional link into existing project room CRUD (no duplication). */
  linkedProjectRoomId?: string | null;
  linkedHouseRoomId?: string | null;
}

export interface ArchitectureZone {
  id: string;
  floorId: string;
  buildingId: string;
  name: string;
  kind: 'department' | 'unit' | 'apartment' | 'zone' | 'wing';
  roomIds: string[];
}

export interface ArchitectureFloor {
  id: string;
  buildingId: string;
  name: string;
  levelIndex: number;
  elevationM: number;
  zoneIds: string[];
  visible: boolean;
}

export interface ArchitectureBuilding {
  id: string;
  siteId: string;
  name: string;
  categoryId: IndustryCategoryId;
  buildingTypeId: string;
  buildingTypeName: string;
  floors: ArchitectureFloor[];
  zones: ArchitectureZone[];
  rooms: ArchitectureRoom[];
  /** Optional link to 3D Property Viewer project. */
  houseProjectId?: string | null;
  exteriorNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArchitectureSite {
  id: string;
  developmentId: string;
  name: string;
  plotWidthM: number;
  plotDepthM: number;
  address: string;
  buildingIds: string[];
}

export interface ArchitectureDevelopment {
  id: string;
  title: string;
  categoryId: IndustryCategoryId;
  description: string;
  sites: ArchitectureSite[];
  buildings: ArchitectureBuilding[];
  /** Optional link to existing AIHomeDecoration project. */
  linkedProjectId?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'in_progress' | 'completed';
}

export interface PropertyCreationDraft {
  step: number;
  categoryId: IndustryCategoryId | null;
  buildingTypeId: string | null;
  title: string;
  description: string;
  address: string;
  plotWidthM: number;
  plotDepthM: number;
  floors: number;
  selectedSpaceIds: string[];
}
