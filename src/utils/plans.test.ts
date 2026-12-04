import { describe, expect, it } from 'vitest';

import { SUBSCRIPTION_PLANS } from '@/mocks/plans';

describe('subscription plans', () => {
  it('exposes Free, Starter, and Pro', () => {
    expect(SUBSCRIPTION_PLANS.map((p) => p.id)).toEqual(['free', 'starter', 'pro']);
  });

  it('keeps Free at zero PKR', () => {
    expect(SUBSCRIPTION_PLANS.find((p) => p.id === 'free')?.pricePkr).toBe(0);
  });

  it('keeps sample prices in ascending order', () => {
    const prices = SUBSCRIPTION_PLANS.map((p) => p.pricePkr);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
