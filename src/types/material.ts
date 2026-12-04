import type { AppCurrency } from '@/types/estimate';

export type MaterialCategory =
  | 'Wall paint'
  | 'Wallpaper'
  | 'Marble'
  | 'Granite'
  | 'Ceramic tiles'
  | 'Porcelain tiles'
  | 'Wooden flooring'
  | 'Vinyl flooring'
  | 'Gypsum'
  | 'Stone'
  | 'Wood panels'
  | 'Glass'
  | 'Metal finishes';

export type MaterialSurface = 'wall' | 'floor' | 'ceiling' | 'accent';

export interface MaterialItem {
  id: string;
  name: string;
  category: MaterialCategory;
  surface: MaterialSurface;
  imageUri: string;
  textureRef?: string | null;
  unit: 'litre' | 'roll' | 'sqm' | 'sheet' | 'piece';
  /** Sample price only — editable demo data. */
  samplePrice: number;
  /** Amounts are sample PKR; UI converts by active region. */
  currency: AppCurrency;
  supplierRef: string;
  colour: string;
  description: string;
  isFavourite: boolean;
  vendorId?: string;
  cityId?: string;
}

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  'Wall paint',
  'Wallpaper',
  'Marble',
  'Granite',
  'Ceramic tiles',
  'Porcelain tiles',
  'Wooden flooring',
  'Vinyl flooring',
  'Gypsum',
  'Stone',
  'Wood panels',
  'Glass',
  'Metal finishes',
];
