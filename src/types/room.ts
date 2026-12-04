import type { MeasurementSet } from './measurement';

export type RoomType =
  | 'Bedroom'
  | 'Living room'
  | 'Kitchen'
  | 'Bathroom'
  | 'Dining room'
  | 'Office'
  | 'Hallway'
  | 'Balcony'
  | 'Other';

export type MeasurementUnit = 'm' | 'cm' | 'ft' | 'in';

export interface RoomPhoto {
  id: string;
  uri: string;
  createdAt: string;
  source: 'gallery' | 'camera';
}

export interface Room {
  id: string;
  projectId: string;
  name: string;
  roomType: RoomType;
  width: number;
  length: number;
  height: number;
  unit: MeasurementUnit;
  notes: string;
  photos: RoomPhoto[];
  measurements?: MeasurementSet;
  scanId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RoomInput {
  name: string;
  roomType: RoomType;
  width: number;
  length: number;
  height: number;
  unit: MeasurementUnit;
  notes?: string;
}

export const ROOM_TYPES: RoomType[] = [
  'Bedroom',
  'Living room',
  'Kitchen',
  'Bathroom',
  'Dining room',
  'Office',
  'Hallway',
  'Balcony',
  'Other',
];
