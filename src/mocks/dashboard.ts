import type { DesignCardData, FurnitureCardData, ProjectCardData } from '@/components';

export const MOCK_CREDIT_BALANCE = 100;

export const MOCK_RECENT_PROJECTS: ProjectCardData[] = [
  {
    id: 'proj_1',
    title: 'Skyline Apartment',
    propertyType: 'Apartment',
    location: 'Lahore',
    status: 'In progress',
    roomCount: 4,
    updatedAtLabel: '2h ago',
    coverUri:
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80',
  },
  {
    id: 'proj_2',
    title: 'Garden Villa Refresh',
    propertyType: 'Villa',
    location: 'Islamabad',
    status: 'Draft',
    roomCount: 6,
    updatedAtLabel: 'Yesterday',
    coverUri:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80',
  },
];

export const MOCK_RECENT_DESIGNS: DesignCardData[] = [
  {
    id: 'des_1',
    title: 'Living room — Japandi',
    styleName: 'Japandi',
    isSimulated: true,
    imageUri:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
  },
  {
    id: 'des_2',
    title: 'Bedroom — Modern Luxury',
    styleName: 'Modern Luxury',
    isSimulated: true,
    imageUri:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80',
  },
];

export const MOCK_STYLES = [
  {
    id: 'style_modern',
    name: 'Modern',
    imageUri:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
  },
  {
    id: 'style_scandi',
    name: 'Scandinavian',
    imageUri:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80',
  },
  {
    id: 'style_industrial',
    name: 'Industrial',
    imageUri:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
  },
];

export const MOCK_FURNITURE: FurnitureCardData[] = [
  {
    id: 'furn_1',
    name: 'Linen Sofa',
    category: 'Sofas',
    dimensionsLabel: '220 × 90 × 85 cm',
    priceLabel: 'PKR 85,000',
    imageUri:
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
  },
  {
    id: 'furn_2',
    name: 'Oak Dining Table',
    category: 'Tables',
    dimensionsLabel: '180 × 90 × 75 cm',
    priceLabel: 'PKR 62,000',
    imageUri:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&q=80',
  },
];

export const MOCK_INSPIRATION = [
  {
    id: 'insp_1',
    title: 'Soft coastal living',
    imageUri:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80',
  },
  {
    id: 'insp_2',
    title: 'Warm minimal kitchen',
    imageUri:
      'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=800&q=80',
  },
];
