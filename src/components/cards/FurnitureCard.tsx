import { ProductCard } from '@/components/cards/ProductCard';

export interface FurnitureCardData {
  id: string;
  name: string;
  category: string;
  dimensionsLabel: string;
  priceLabel: string;
  imageUri?: string | null;
  isFavourite?: boolean;
}

interface FurnitureCardProps {
  item: FurnitureCardData;
  onPress?: () => void;
}

export function FurnitureCard({ item, onPress }: FurnitureCardProps) {
  return (
    <ProductCard
      name={item.name}
      category={item.category}
      priceLabel={item.priceLabel}
      imageUri={item.imageUri}
      onPress={onPress}
      width={160}
    />
  );
}
