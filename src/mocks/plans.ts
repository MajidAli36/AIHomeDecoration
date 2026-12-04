import type { CreditPack, SubscriptionPlan } from '@/types/subscription';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    pricePkr: 0,
    interval: 'month',
    aiCredits: 20,
    maxProjects: 2,
    features: [
      '20 AI credits to start',
      'Sample renovation estimates',
      '2 saved projects',
      'Browse styles & catalogues',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    pricePkr: 999,
    interval: 'month',
    aiCredits: 120,
    maxProjects: 8,
    features: [
      '120 AI credits / month',
      'Credit packs available',
      'Budget tracker',
      '8 saved projects',
      'Contractor directory (preview)',
    ],
    highlighted: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    pricePkr: 2499,
    interval: 'month',
    aiCredits: 400,
    maxProjects: 40,
    features: [
      '400 AI credits / month',
      'Hi-res export credits',
      'Priority mock generation',
      '40 saved projects',
      'Quotes → budget expenses',
    ],
  },
];

export const CREDIT_PACKS: CreditPack[] = [
  { id: 'pack_50', name: '50 credits', credits: 50, pricePkr: 399 },
  { id: 'pack_150', name: '150 credits', credits: 150, pricePkr: 999 },
  { id: 'pack_400', name: '400 credits', credits: 400, pricePkr: 2299 },
];
