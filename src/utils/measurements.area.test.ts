import { describe, expect, it } from 'vitest';

import { formatArea, fromSquareMetres, toSquareMetres } from '@/utils/measurements';

describe('marla / kanal area helpers', () => {
  it('converts marla with 225 sq ft standard', () => {
    const sqm = toSquareMetres(1, 'marla', 225);
    expect(fromSquareMetres(sqm, 'ft2')).toBeCloseTo(225, 1);
    expect(formatArea(sqm, 'marla', 2, 225)).toContain('1.00 marla');
  });

  it('uses 1 kanal = 20 marla', () => {
    const oneKanal = toSquareMetres(1, 'kanal', 225);
    const twentyMarla = toSquareMetres(20, 'marla', 225);
    expect(oneKanal).toBeCloseTo(twentyMarla, 5);
  });
});
