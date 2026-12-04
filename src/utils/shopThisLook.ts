import type { FurnitureItem } from '@/types/furniture';
import type { MaterialItem } from '@/types/material';

/** Match catalogue items by style tags / name keywords. */
export function shopThisLook(
  styleName: string,
  styleTags: string[] = [],
  catalogue: { furniture: FurnitureItem[]; materials: MaterialItem[] } = {
    furniture: [],
    materials: [],
  },
) {
  const needles = [
    ...styleTags.map((t) => t.toLowerCase()),
    ...styleName.toLowerCase().split(/\s+/),
  ].filter((t) => t.length > 2);

  const scoreFurniture = (item: FurnitureItem) => {
    const hay =
      `${item.name} ${item.category} ${item.material} ${(item.styleTags ?? []).join(' ')}`.toLowerCase();
    return needles.reduce((s, n) => (hay.includes(n) ? s + 1 : s), 0);
  };

  const scoreMaterial = (item: MaterialItem) => {
    const hay = `${item.name} ${item.category} ${item.surface} ${item.colour}`.toLowerCase();
    return needles.reduce((s, n) => (hay.includes(n) ? s + 1 : s), 0);
  };

  const furniture = [...catalogue.furniture]
    .map((item) => ({ item, score: scoreFurniture(item) }))
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, 4)
    .map((x) => x.item);

  const materials = [...catalogue.materials]
    .map((item) => ({ item, score: scoreMaterial(item) }))
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .slice(0, 4)
    .map((x) => x.item);

  return { furniture, materials };
}
