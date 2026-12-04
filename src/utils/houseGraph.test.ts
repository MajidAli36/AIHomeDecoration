import { describe, expect, it } from 'vitest';

import { createSampleHouseProject } from '@/mocks/sampleHouse';
import { getConnectedRooms, navigateToRoom } from '@/utils/houseGraph';

describe('house property graph', () => {
  it('connects living room to dining and entrance', () => {
    const house = createSampleHouseProject();
    const living = house.rooms.find((r) => r.name === 'Living room');
    expect(living).toBeTruthy();
    const links = getConnectedRooms(house, living!.id);
    const names = links.map((l) => l.room.name);
    expect(names).toContain('Dining room');
    expect(names).toContain('Entrance');
  });

  it('allows stair navigation between floors', () => {
    const house = createSampleHouseProject();
    const stair = house.rooms.find((r) => r.name === 'Stair hall')!;
    const lounge = house.rooms.find((r) => r.name === 'Family lounge')!;
    const result = navigateToRoom(house, stair.id, lounge.id);
    expect(result.ok).toBe(true);
    expect(result.connection?.kind).toBe('stair');
  });
});
