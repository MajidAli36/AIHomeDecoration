import type {
  BudgetExpense,
  ContractorListing,
  FixtureItem,
  GuideItem,
  MoodBoard,
  PlannerTask,
  Quote,
  QuoteRequest,
  StyleItem,
} from '@prisma/client';

/** DTOs mirror the mobile types in src/types/* and src/services/budget/types.ts. */

export function mapStyle(s: StyleItem) {
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    previewUri: s.previewUri,
    colourPalette: s.colourPalette,
    materials: s.materials,
    furnitureCharacteristics: s.furnitureCharacteristics,
    isFavourite: false,
    tags: s.tags,
  };
}

export function mapGuide(g: GuideItem) {
  return {
    id: g.id,
    title: g.title,
    summary: g.summary,
    body: g.body,
    placeholder: true as const,
  };
}

export function mapFixture(f: FixtureItem) {
  return {
    id: f.id,
    name: f.name,
    category: f.category,
    widthCm: f.widthCm,
    heightCm: f.heightCm,
    colour: f.colour,
    badge: f.badge,
    description: f.description,
    isMock: false as const,
  };
}

export function mapContractor(c: ContractorListing) {
  return {
    id: c.id,
    name: c.name,
    category: c.category,
    cityId: c.cityId,
    cityLabel: c.cityLabel,
    about: c.about,
    rating: c.rating,
    yearsExperience: c.yearsExperience,
    verified: c.verified,
    phone: c.phone,
    whatsapp: c.whatsapp,
    portfolioUris: c.portfolioUris,
    services: c.services,
  };
}

export function mapQuoteRequest(r: QuoteRequest) {
  return {
    id: r.id,
    estimateId: r.estimateId,
    projectId: r.projectId,
    contractorIds: r.contractorIds,
    message: r.message,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  };
}

export function mapQuote(q: Quote) {
  return {
    id: q.id,
    requestId: q.requestId,
    contractorId: q.contractorId,
    amount: q.amount,
    currency: q.currency,
    timelineDays: q.timelineDays,
    notes: q.notes,
    createdAt: q.createdAt.toISOString(),
  };
}

export function mapExpense(e: BudgetExpense) {
  return {
    id: e.id,
    projectId: e.projectId,
    amount: e.amount,
    currency: e.currency,
    category: e.category,
    date: e.date,
    paidTo: e.paidTo ?? undefined,
    note: e.note ?? undefined,
    receiptUri: e.receiptUri ?? null,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}

export function mapTask(t: PlannerTask) {
  return {
    id: t.id,
    projectId: t.projectId,
    phase: t.phase,
    title: t.title,
    done: t.done,
    dueDate: t.dueDate ?? undefined,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

export function mapMoodBoard(m: MoodBoard) {
  return {
    id: m.id,
    projectId: m.projectId ?? undefined,
    title: m.title,
    itemUris: m.itemUris,
    colors: m.colors,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  };
}
