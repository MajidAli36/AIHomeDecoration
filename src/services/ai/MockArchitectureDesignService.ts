import type { IndustryCategoryId } from '@/types/architecture';
import { createId } from '@/utils/id';

/**
 * Simulated architecture / design AI only.
 * Never call external AI providers from the mobile app.
 * Concepts are not verified architectural or engineering plans.
 */

export type ArchitectureAiWorkflow =
  | 'interior_redesign'
  | 'exterior_redesign'
  | 'floor_plan_suggestions'
  | 'building_concept'
  | 'landscape_design'
  | 'furniture_arrangement'
  | 'room_decoration'
  | 'architectural_style';

export interface ArchitectureAiRequest {
  workflow: ArchitectureAiWorkflow;
  categoryId?: IndustryCategoryId;
  buildingTypeName?: string;
  spaceName?: string;
  styleHint?: string;
  prompt?: string;
}

export interface ArchitectureAiConcept {
  id: string;
  workflow: ArchitectureAiWorkflow;
  title: string;
  summary: string;
  suggestions: string[];
  styleTags: string[];
  disclaimer: string;
  /** Placeholder imagery — not a generated plan. */
  previewImageUri: string;
  createdAt: string;
  isMock: true;
}

const DISCLAIMER =
  'Simulated AI concept only — not a verified architectural, structural, clinical, or engineering plan.';

const PREVIEWS = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80',
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80',
];

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const WORKFLOW_COPY: Record<
  ArchitectureAiWorkflow,
  { title: string; suggestions: string[]; tags: string[] }
> = {
  interior_redesign: {
    title: 'Interior redesign concept',
    suggestions: [
      'Clarify circulation with a single primary axis',
      'Layer ambient + task lighting',
      'Keep material palette to 3–4 finishes',
    ],
    tags: ['interior', 'materials', 'lighting'],
  },
  exterior_redesign: {
    title: 'Exterior redesign concept',
    suggestions: [
      'Simplify facade massing',
      'Align openings to structural bays (visual only)',
      'Add soft landscape buffer at the entry',
    ],
    tags: ['facade', 'cladding', 'landscape'],
  },
  floor_plan_suggestions: {
    title: 'Floor plan suggestion set',
    suggestions: [
      'Cluster wet rooms to shorten service runs (concept)',
      'Place public spaces near the main entrance',
      'Reserve a clear egress corridor width (not code-checked)',
    ],
    tags: ['planning', 'zones', 'circulation'],
  },
  building_concept: {
    title: 'Building concept visualization',
    suggestions: [
      'Express a clear podium / tower hierarchy',
      'Use a calm base material with accent verticals',
      'Prioritize daylit common areas (visual)',
    ],
    tags: ['massing', 'concept', 'style'],
  },
  landscape_design: {
    title: 'Landscape design concept',
    suggestions: [
      'Define arrival path with paving contrast',
      'Add seating nodes at shade intervals',
      'Use layered planting heights for depth',
    ],
    tags: ['landscape', 'planting', 'paths'],
  },
  furniture_arrangement: {
    title: 'Furniture arrangement concept',
    suggestions: [
      'Keep primary circulation ≥ 900 mm clear (sample)',
      'Anchor seating around a focal wall',
      'Align desks to natural light where possible',
    ],
    tags: ['furniture', 'layout'],
  },
  room_decoration: {
    title: 'Room decoration concept',
    suggestions: [
      'One accent wall + quiet remaining planes',
      'Mix matte walls with one reflective surface',
      'Limit decorative objects to three focal pieces',
    ],
    tags: ['decoration', 'styling'],
  },
  architectural_style: {
    title: 'Architectural style suggestions',
    suggestions: [
      'Modern minimal with warm timber accents',
      'Contemporary with stone base and glass upper',
      'Soft contemporary for hospitality / residential',
    ],
    tags: ['style', 'aesthetics'],
  },
};

export const MockArchitectureDesignService = {
  async suggest(request: ArchitectureAiRequest): Promise<ArchitectureAiConcept> {
    await delay(600 + Math.floor(Math.random() * 500));
    const base = WORKFLOW_COPY[request.workflow];
    const scope = [request.buildingTypeName, request.spaceName, request.styleHint, request.prompt]
      .filter(Boolean)
      .join(' · ');

    return {
      id: createId('arch_ai'),
      workflow: request.workflow,
      title: base.title,
      summary: scope
        ? `Mock concept for ${scope}. Replaceable when a backend AI pipeline exists.`
        : `Mock ${base.title.toLowerCase()} for ${request.categoryId ?? 'general'} properties.`,
      suggestions: base.suggestions,
      styleTags: base.tags,
      disclaimer: DISCLAIMER,
      previewImageUri: PREVIEWS[Math.floor(Math.random() * PREVIEWS.length)]!,
      createdAt: new Date().toISOString(),
      isMock: true,
    };
  },

  listWorkflows(): Array<{ id: ArchitectureAiWorkflow; label: string }> {
    return [
      { id: 'interior_redesign', label: 'Interior redesign' },
      { id: 'exterior_redesign', label: 'Exterior redesign' },
      { id: 'floor_plan_suggestions', label: 'Floor plan suggestions' },
      { id: 'building_concept', label: 'Building concept' },
      { id: 'landscape_design', label: 'Landscape design' },
      { id: 'furniture_arrangement', label: 'Furniture arrangement' },
      { id: 'room_decoration', label: 'Room decoration' },
      { id: 'architectural_style', label: 'Architectural style' },
    ];
  },
};
