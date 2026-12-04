import { describe, expect, it } from 'vitest';

import { previewRoomCost } from '@/utils/estimates';
import { roomDimensionsToMetres, toMetres } from '@/utils/measurements';

describe('estimate unit consistency', () => {
  it('converts room dims from room unit to metres before preview (room-create path)', () => {
    const room = { width: 13.12, length: 16.4, height: 9.19, unit: 'ft' as const };
    const m = roomDimensionsToMetres(room);
    expect(m.widthM).toBeCloseTo(toMetres(13.12, 'ft'), 2);
    expect(m.lengthM).toBeCloseTo(toMetres(16.4, 'ft'), 2);
    expect(m.heightM).toBeCloseTo(toMetres(9.19, 'ft'), 2);

    const preview = previewRoomCost({
      roomWidthM: m.widthM,
      roomLengthM: m.lengthM,
      roomHeightM: m.heightM,
      doorOpenings: [{ width: 0.9, height: 2.1 }],
      windowOpenings: [{ width: 1.2, height: 1.4 }],
    });

    expect(preview.quantitySummary.floorAreaSqm).toBeCloseTo(m.widthM * m.lengthM, 2);
  });

  it('keeps openings in metres on estimate-create path (no double conversion)', () => {
    const widthM = toMetres(4, 'm');
    const lengthM = toMetres(5, 'm');
    const heightM = toMetres(2.8, 'm');
    const doors = [{ width: 0.9, height: 2.1 }];
    const windows = [{ width: 1.2, height: 1.4 }];

    const a = previewRoomCost({
      roomWidthM: widthM,
      roomLengthM: lengthM,
      roomHeightM: heightM,
      doorOpenings: doors,
      windowOpenings: windows,
    });
    const b = previewRoomCost({
      roomWidthM: widthM,
      roomLengthM: lengthM,
      roomHeightM: heightM,
      doorOpenings: doors,
      windowOpenings: windows,
    });

    expect(a.quantitySummary.doors).toBe(1);
    expect(a.quantitySummary.windows).toBe(1);
    expect(a.grandTotal).toBe(b.grandTotal);
    expect(a.quantitySummary.wallAreaGrossSqm).toBeCloseTo(2 * (4 + 5) * 2.8, 2);
  });
});
