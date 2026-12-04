import { ok } from '@/lib/http';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    pricePkr: 0,
    aiCredits: 3,
    features: ['3 AI designs / month', '1 estimate PDF / month', 'Basic catalogues'],
  },
  {
    id: 'starter',
    name: 'Starter',
    pricePkr: 1499,
    aiCredits: 40,
    features: ['40 AI designs', 'Unlimited estimates', 'Priority support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    pricePkr: 3999,
    aiCredits: 150,
    features: ['150 AI designs', 'PDF export', 'Team sharing (soon)'],
  },
];

export async function GET() {
  return ok(PLANS);
}
