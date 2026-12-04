/**
 * Mobile feature flags — hide unfinished / out-of-scope modules cleanly.
 * Flip flags here; keep route files mounted so Expo Router stays stable.
 */
export const features = {
  /** Simulated AR scan. When false, use manual measurements instead. */
  roomScanAR: false,
  /** 3D Room Viewer (expo-gl boxes). When true, show with Preview badge. */
  roomViewer3D: true,
  /** Property & Project Studio (builder audience later). */
  propertyStudio: false,
  /** 3D Property Viewer (dollhouse / walk). */
  propertyViewer3D: false,
  /** Contractor directory — off until a real contractors API exists. */
  contractors: false,
  /** Budget vs actual — off until a real budget API exists. */
  budgetTracker: false,
  /** Renovation planner — off until a real planner API exists. */
  planner: false,
  /** Mood boards — off until a real mood-board API exists. */
  moodBoards: false,
  /** Guides / articles — off until CMS content API exists. */
  guides: false,
} as const;

export type FeatureKey = keyof typeof features;

/** Enabled features that should show a small "Preview" badge in the UI. */
export const featurePreview: Partial<Record<FeatureKey, boolean>> = {
  roomViewer3D: true,
};

export function isFeatureEnabled(key: FeatureKey): boolean {
  return features[key];
}

export function isFeaturePreview(key: FeatureKey): boolean {
  return Boolean(features[key] && featurePreview[key]);
}
