/**
 * Remaining local seed helpers for Property Studio (no catalogue API yet).
 * Product catalogues (styles, furniture, materials, guides, fixtures, contractors)
 * are served from the Next.js API.
 */

export const MOCK_MODE_BANNER =
  'API mode — catalogues and projects load from EXPO_PUBLIC_API_BASE_URL.';

export * from './plans';
export * from './buildingTemplates';
export * from './sampleHouse';
