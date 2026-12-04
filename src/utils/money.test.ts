import { describe, expect, it, beforeEach } from 'vitest';

import { convertFromPkr, formatRegionalPrice, setActiveMoneyContext } from '@/utils/money';

describe('region money', () => {
  beforeEach(() => {
    setActiveMoneyContext('PK', 'PKR');
  });

  it('keeps PKR amounts in Pakistan', () => {
    expect(formatRegionalPrice(85_000, 'PKR')).toBe('PKR 85,000');
  });

  it('converts PKR samples to USD for US region', () => {
    setActiveMoneyContext('US', 'USD');
    expect(convertFromPkr(278_000, 'USD')).toBeCloseTo(1000, 5);
    expect(formatRegionalPrice(278_000, 'PKR')).toContain('USD');
  });

  it('converts to AED for UAE', () => {
    setActiveMoneyContext('AE', 'AED');
    expect(convertFromPkr(76_000, 'AED')).toBeCloseTo(1000, 5);
  });
});
