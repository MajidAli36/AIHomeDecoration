import { describe, expect, it } from 'vitest';

import { MockRoomScanningService } from '@/services/scanning/MockRoomScanningService';

describe('simulated scan dimensions', () => {
  it('returns wall-by-wall breakdown with openings', async () => {
    const result = await MockRoomScanningService.startSimulatedScan({
      roomId: 'room_test',
      widthM: 4,
      lengthM: 5,
      heightM: 2.8,
    });

    expect(result.simulated).toBe(true);
    expect(result.measurements.walls?.length).toBe(4);
    expect(result.measurements.openings.length).toBeGreaterThanOrEqual(2);
    expect(result.measurements.floorArea).toBeGreaterThan(0);
    expect(result.measurements.wallArea).toBeGreaterThan(0);
    for (const wall of result.measurements.walls ?? []) {
      expect(wall.lengthM).toBeGreaterThan(0);
      expect(wall.netAreaM2).toBeLessThanOrEqual(wall.grossAreaM2 + 0.001);
    }
  });
});
