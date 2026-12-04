import type { AppCurrency } from '@/types/estimate';

export type FurnitureCategory =
  | 'Beds'
  | 'Sofas'
  | 'Chairs'
  | 'Tables'
  | 'Wardrobes'
  | 'Cabinets'
  | 'TV units'
  | 'Dining furniture'
  | 'Office furniture'
  | 'Kitchen cabinets'
  | 'Lighting'
  | 'Accessories'
  | 'Healthcare equipment'
  | 'Fitness equipment'
  | 'Hospitality furniture'
  | 'Education furniture'
  | 'Industrial equipment';

export interface FurnitureItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  widthCm: number;
  heightCm: number;
  depthCm: number;
  /** Sample price only — not a real market price. */
  samplePrice: number;
  /** Amounts are sample PKR; UI converts by active region. */
  currency: AppCurrency;
  material: string;
  colour: string;
  imageUri: string;
  modelRef?: string | null;
  isFavourite: boolean;
  /** Optional tags for “shop this look” style matching. */
  styleTags?: string[];
  vendorId?: string;
  cityId?: string;
}

export const FURNITURE_CATEGORIES: FurnitureCategory[] = [
  'Beds',
  'Sofas',
  'Chairs',
  'Tables',
  'Wardrobes',
  'Cabinets',
  'TV units',
  'Dining furniture',
  'Office furniture',
  'Kitchen cabinets',
  'Lighting',
  'Accessories',
  'Healthcare equipment',
  'Fitness equipment',
  'Hospitality furniture',
  'Education furniture',
  'Industrial equipment',
];
