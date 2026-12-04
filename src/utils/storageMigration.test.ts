import { describe, expect, it } from 'vitest';

import { migrateEstimate } from '@/utils/migrateEstimate';

describe('storageMigration', () => {
  it('upgrades old estimates missing quantitySummary and group', () => {
    const old = {
      id: 'est_old',
      projectId: 'p1',
      roomId: 'r1',
      title: 'Old save',
      currency: 'PKR' as const,
      wastagePercent: 10,
      curtainFullness: 2,
      materials: [
        {
          id: 'm1',
          name: 'Paint',
          category: 'Paint',
          quantity: 10,
          unit: 'litre',
          unitPrice: 1200,
          wastagePercent: 10,
          total: 12000,
          isSamplePrice: true as const,
        },
      ],
      labor: [
        {
          id: 'l1',
          description: 'Labour',
          hours: 8,
          hourlyRate: 1500,
          total: 12000,
          isSamplePrice: true as const,
        },
      ],
      additionalCharges: 0,
      materialSubtotal: 12000,
      laborSubtotal: 12000,
      grandTotal: 24000,
      notes: '',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    };

    const next = migrateEstimate(old);
    expect(next.quantitySummary.brickCount).toBe(0);
    expect(next.materials[0]?.group).toBe('Other');
    expect(next.labor[0]?.group).toBe('Labour');
    expect(next.structureSubtotal).toBe(0);
    expect(next.grandTotal).toBe(24000);
  });
});
