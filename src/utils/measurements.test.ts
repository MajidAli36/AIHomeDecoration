import { describe, expect, it } from 'vitest';

import {
  calculateNetWallArea,
  calculateRectangleArea,
  calculateWallArea,
  convertArea,
  convertLinear,
  fromMetres,
  toMetres,
} from './measurements';

describe('measurement conversions', () => {
  it('converts metres to centimetres and back', () => {
    expect(fromMetres(1.5, 'cm')).toBeCloseTo(150);
    expect(toMetres(150, 'cm')).toBeCloseTo(1.5);
  });

  it('converts feet and inches', () => {
    expect(toMetres(1, 'ft')).toBeCloseTo(0.3048);
    expect(toMetres(12, 'in')).toBeCloseTo(0.3048);
    expect(convertLinear(10, 'ft', 'm')).toBeCloseTo(3.048);
  });

  it('converts square metres and square feet', () => {
    expect(convertArea(1, 'm2', 'ft2')).toBeCloseTo(10.7639, 3);
    expect(convertArea(10.7639, 'ft2', 'm2')).toBeCloseTo(1, 3);
  });
});

describe('measurement calculations', () => {
  it('calculates floor and wall areas', () => {
    expect(calculateRectangleArea(4, 5)).toBe(20);
    expect(calculateWallArea(4, 5, 2.7)).toBeCloseTo(48.6);
  });

  it('subtracts openings from wall area', () => {
    const wallArea = calculateWallArea(4, 5, 2.7);
    const net = calculateNetWallArea(wallArea, [
      { width: 0.9, height: 2.1 },
      { width: 1.2, height: 1.4 },
    ]);
    expect(net).toBeCloseTo(wallArea - 0.9 * 2.1 - 1.2 * 1.4);
  });

  it('never returns negative net wall area', () => {
    expect(calculateNetWallArea(2, [{ width: 2, height: 2 }])).toBe(0);
  });
});
