import { describe, expect, it } from 'vitest';

import { checkFurnitureFit } from '@/utils/furnitureFit';

describe('checkFurnitureFit', () => {
  it('marks comfortable fits', () => {
    const result = checkFurnitureFit(
      { widthM: 4, lengthM: 5 },
      { widthCm: 160, depthCm: 210 },
    );
    expect(result.status).toBe('fits');
    expect(result.fits).toBe(true);
  });

  it('marks tight clearance under 30cm', () => {
    const result = checkFurnitureFit(
      { widthM: 1.75, lengthM: 2.3 },
      { widthCm: 160, depthCm: 210 },
    );
    expect(result.status).toBe('tight');
    expect(result.fits).toBe(true);
  });

  it('rejects oversized pieces', () => {
    const result = checkFurnitureFit(
      { widthM: 1.2, lengthM: 1.5 },
      { widthCm: 220, depthCm: 95 },
    );
    expect(result.status).toBe('no');
    expect(result.fits).toBe(false);
  });
});
