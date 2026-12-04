import { CATALOGUE_PLACEHOLDER_IMAGE } from '@/constants/app';
import type { FurnitureCategory, FurnitureItem } from '@/types/furniture';
import type { MaterialCategory, MaterialItem } from '@/types/material';
import type { PlanId, SubscriptionPlan, SubscriptionState } from '@/types/subscription';

type ApiFurniture = {
  id: string;
  name: string;
  category: string;
  description?: string;
  price?: number;
  pricePkr?: number;
  currency?: string;
  imageUri?: string | null;
  widthCm?: number | null;
  heightCm?: number | null;
  depthCm?: number | null;
  styleTags?: string[];
  countryCode?: string;
  isFavourite?: boolean;
};

type ApiMaterial = {
  id: string;
  name: string;
  category: string;
  description?: string;
  price?: number;
  pricePkr?: number;
  unit?: string;
  currency?: string;
  imageUri?: string | null;
  surface?: string | null;
  styleTags?: string[];
  countryCode?: string;
  isFavourite?: boolean;
};

const FURNITURE_CATEGORY_MAP: Record<string, FurnitureCategory> = {
  Sofa: 'Sofas',
  Sofas: 'Sofas',
  Table: 'Tables',
  Tables: 'Tables',
  Chair: 'Chairs',
  Chairs: 'Chairs',
  Bed: 'Beds',
  Beds: 'Beds',
  Wardrobe: 'Wardrobes',
  Lighting: 'Lighting',
  Accessories: 'Accessories',
};

const MATERIAL_CATEGORY_MAP: Record<string, MaterialCategory> = {
  Paint: 'Wall paint',
  'Wall paint': 'Wall paint',
  Tile: 'Ceramic tiles',
  Tiles: 'Ceramic tiles',
  Wallpaper: 'Wallpaper',
  Flooring: 'Wooden flooring',
  Wood: 'Wood panels',
};

export function mapFurnitureFromApi(item: ApiFurniture, favouriteIds: string[] = []): FurnitureItem {
  const category = FURNITURE_CATEGORY_MAP[item.category] ?? 'Accessories';
  return {
    id: item.id,
    name: item.name,
    category,
    widthCm: item.widthCm ?? 0,
    heightCm: item.heightCm ?? 0,
    depthCm: item.depthCm ?? 0,
    samplePrice: item.price ?? item.pricePkr ?? 0,
    currency: 'PKR',
    material: item.description?.split('·')[0]?.trim() || 'Catalogue',
    colour: '—',
    imageUri: item.imageUri || CATALOGUE_PLACEHOLDER_IMAGE,
    isFavourite: favouriteIds.includes(item.id) || Boolean(item.isFavourite),
    styleTags: item.styleTags,
  };
}

export function mapMaterialFromApi(item: ApiMaterial, favouriteIds: string[] = []): MaterialItem {
  const category = MATERIAL_CATEGORY_MAP[item.category] ?? 'Wall paint';
  const surfaceRaw = item.surface ?? 'wall';
  const surface =
    surfaceRaw === 'floor' || surfaceRaw === 'ceiling' || surfaceRaw === 'accent'
      ? surfaceRaw
      : 'wall';
  return {
    id: item.id,
    name: item.name,
    category,
    surface,
    samplePrice: item.price ?? item.pricePkr ?? 0,
    unit: (item.unit as MaterialItem['unit']) || 'sqm',
    currency: 'PKR',
    colour: '—',
    imageUri: item.imageUri || CATALOGUE_PLACEHOLDER_IMAGE,
    isFavourite: favouriteIds.includes(item.id) || Boolean(item.isFavourite),
    supplierRef: item.countryCode ?? 'api',
    description: item.description ?? '',
  };
}

type ApiPlan = {
  id: string;
  name: string;
  pricePkr: number;
  aiCredits: number;
  features: string[];
  interval?: 'month';
  maxProjects?: number;
  highlighted?: boolean;
};

export function mapPlanFromApi(plan: ApiPlan): SubscriptionPlan {
  return {
    id: plan.id as PlanId,
    name: plan.name,
    pricePkr: plan.pricePkr,
    interval: 'month',
    aiCredits: plan.aiCredits,
    maxProjects: plan.maxProjects ?? (plan.id === 'free' ? 2 : plan.id === 'starter' ? 10 : 100),
    features: plan.features,
    highlighted: plan.highlighted ?? plan.id === 'starter',
  };
}

type ApiSubscription = {
  planId: string;
  creditBalance: number;
  status?: string;
  renewsAt?: string | null;
  referralCode?: string;
  referralCreditsEarned?: number;
};

export function mapSubscriptionFromApi(state: ApiSubscription): SubscriptionState {
  return {
    planId: (state.planId as PlanId) || 'free',
    status: state.status === 'active' ? 'active' : 'none',
    renewsAt: state.renewsAt ?? null,
    creditBalance: state.creditBalance ?? 0,
    lowCreditThreshold: 5,
    referralCode: state.referralCode ?? '',
    referralCreditsEarned: state.referralCreditsEarned ?? 0,
  };
}
