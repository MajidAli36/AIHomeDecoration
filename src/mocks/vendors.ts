import type { Vendor } from '@/types/planner';

export const VENDORS: Vendor[] = [
  {
    id: 'vendor_lahore_home',
    name: 'Canal Furniture Mart',
    cityId: 'lahore',
    area: 'Canal Road',
    phone: '+92 300 1111001',
    whatsapp: '+923001111001',
  },
  {
    id: 'vendor_karachi_tile',
    name: 'Clifton Tile House',
    cityId: 'karachi',
    area: 'Clifton',
    phone: '+92 300 1111002',
    whatsapp: '+923001111002',
  },
  {
    id: 'vendor_islamabad_light',
    name: 'Blue Area Lighting',
    cityId: 'islamabad',
    area: 'Blue Area',
    phone: '+92 300 1111003',
    whatsapp: '+923001111003',
  },
  {
    id: 'vendor_lahore_paint',
    name: 'Johar Town Paints',
    cityId: 'lahore',
    area: 'Johar Town',
    phone: '+92 300 1111004',
    whatsapp: '+923001111004',
  },
];

export function getVendor(id?: string | null) {
  if (!id) return null;
  return VENDORS.find((v) => v.id === id) ?? null;
}
