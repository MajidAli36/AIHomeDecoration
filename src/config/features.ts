/**
 * Mobile feature flags — hide unfinished / out-of-scope modules cleanly.
 * Flip flags here; keep route files mounted so Expo Router stays stable.
 */
export const features = {
  /** Simulated AR scan (not survey-grade). */
  roomScanAR: true,
  /** 3D Room Viewer (expo-gl boxes). */
  roomViewer3D: true,
  /** Property & Project Studio. */
  propertyStudio: true,
  /** 3D Property Viewer (dollhouse / walk). */
  propertyViewer3D: true,
  /** Contractor directory. */
  contractors: true,
  /** Budget vs actual. */
  budgetTracker: true,
  /** Renovation planner. */
  planner: true,
  /** Mood boards. */
  moodBoards: true,
  /** Guides / articles. */
  guides: true,
} as const;

export type FeatureKey = keyof typeof features;

/** Enabled features that should show a small "Preview" badge in the UI. */
export const featurePreview: Partial<Record<FeatureKey, boolean>> = {
  roomScanAR: true,
  roomViewer3D: true,
  propertyViewer3D: true,
};

export function isFeatureEnabled(key: FeatureKey): boolean {
  return features[key];
}

export function isFeaturePreview(key: FeatureKey): boolean {
  return Boolean(features[key] && featurePreview[key]);
}
