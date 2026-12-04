import { ProductCard } from '@/components/cards/ProductCard';

export interface MaterialCardData {
  id: string;
  name: string;
  category: string;
  unit: string;
  priceLabel: string;
  imageUri?: string | null;
  colour?: string;
}

interface MaterialCardProps {
  material: MaterialCardData;
  onPress?: () => void;
}

/** Catalogue card — priceLabel must already include a single unit via formatPrice(). */
export function MaterialCard({ material, onPress }: MaterialCardProps) {
  return (
    <ProductCard
      name={material.name}
      category={material.category}
      priceLabel={material.priceLabel}
      imageUri={material.imageUri}
      onPress={onPress}
      width={160}
    />
  );
}
