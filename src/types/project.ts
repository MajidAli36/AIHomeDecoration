import type { Room } from './room';

/**
 * Property types available when creating / filtering projects.
 * Kept as a const array so Zod schemas and UI stay in sync.
 */
export const PROPERTY_TYPES = [
  // Residential
  'Residential',
  'Apartment',
  'Flat',
  'Studio',
  'Condo',
  'Penthouse',
  'Duplex',
  'House',
  'Villa',
  'Townhouse',
  'Bungalow',
  'Cottage',
  'Farmhouse',
  // Workplaces
  'Office',
  'Coworking',
  'Home office',
  // Retail & commercial
  'Commercial',
  'Retail shop',
  'Boutique',
  'Showroom',
  'Mall unit',
  'Warehouse',
  // Hospitality & F&B
  'Restaurant',
  'Cafe',
  'Hotel',
  'Guest house',
  'Bar / Lounge',
  'Event hall',
  // Beauty & wellness
  'Salon',
  'Spa',
  'Gym / Fitness',
  'Clinic',
  // Community / other
  'School',
  'Mosque / Worship',
  'Library',
  'Creative studio',
  'Factory',
  'Other',
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export type ProjectStatus = 'Draft' | 'In progress' | 'Completed' | 'Archived';
export type ProjectKind = 'new_build' | 'renovation' | 'single_room';

export interface Project {
  id: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  location: string;
  status: ProjectStatus;
  /** Optional planning budget in PKR. */
  budgetAmount?: number;
  projectKind?: ProjectKind;
  coverUri?: string | null;
  photoUris: string[];
  rooms: Room[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  title: string;
  description: string;
  propertyType: PropertyType;
  location: string;
  status?: ProjectStatus;
  budgetAmount?: number;
  projectKind?: ProjectKind;
  coverUri?: string | null;
  photoUris?: string[];
}

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Draft',
  'In progress',
  'Completed',
  'Archived',
];
