import { describe, expect, it } from 'vitest';

import {
  formatDate,
  formatDimensionsCm,
  formatLocaleDate,
  formatPKR,
  formatPKRCompact,
  formatPrice,
  formatUnitPrice,
  pluralize,
  sentenceCase,
} from '@/utils/format';

describe('format helpers', () => {
  it('formats price with a single unit', () => {
    expect(formatPrice(1200, 'PKR', 'litre')).toBe('PKR 1,200 / litre');
    expect(formatPrice(1200, 'PKR', '/ litre')).toBe('PKR 1,200 / litre');
    expect(formatUnitPrice(1200, 'litre')).toBe('PKR 1,200 / litre');
  });

  it('formats PKR compact lakh/crore', () => {
    expect(formatPKR(1250000)).toBe('PKR 1,250,000');
    expect(formatPKRCompact(1_250_000)).toBe('PKR 12.5 lakh');
    expect(formatPKRCompact(12_000_000)).toBe('PKR 1.20 crore');
    expect(formatDate('2026-11-28T00:00:00.000Z')).toContain('2026');
  });

  it('pluralizes rooms', () => {
    expect(pluralize(1, 'room')).toBe('1 room');
    expect(pluralize(2, 'room')).toBe('2 rooms');
  });

  it('formats dimensions as W · D · H', () => {
    expect(formatDimensionsCm(160, 110, 210)).toBe('W 160 · D 210 · H 110 cm');
  });

  it('formats locale dates', () => {
    expect(formatLocaleDate('2026-11-28T00:00:00.000Z')).toContain('2026');
  });

  it('sentence-cases labels', () => {
    expect(sentenceCase('estimate living room')).toBe('Estimate living room');
  });
});
