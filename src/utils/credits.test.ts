import { describe, expect, it } from 'vitest';

import { CREDIT_COSTS, getCreditCost } from '@/constants/credits';

describe('weighted credit costs', () => {
  it('returns configured costs for each operation', () => {
    expect(getCreditCost('ai_generate')).toBe(10);
    expect(getCreditCost('ai_regenerate')).toBe(8);
    expect(getCreditCost('hires_export')).toBe(5);
    expect(getCreditCost('scan_simulate')).toBe(2);
  });

  it('keeps regenerate cheaper than generate', () => {
    expect(CREDIT_COSTS.ai_regenerate).toBeLessThan(CREDIT_COSTS.ai_generate);
  });
});
