import { describe, expect, it } from 'vitest';

import {
  buildRenovationEstimate,
  calculateBrickCount,
  calculateCementBags,
  calculateCurtainWidth,
  calculateFloorTilesSqm,
  calculatePaintLitres,
  calculateSkirtingMetres,
  calculateWallpaperRolls,
  previewRoomCost,
} from './estimates';

describe('renovation estimate calculations', () => {
  it('adds wastage to paint litres', () => {
    expect(calculatePaintLitres(50, 10, 10)).toBeCloseTo(5.5);
  });

  it('adds wastage to floor tiles', () => {
    expect(calculateFloorTilesSqm(20, 10)).toBeCloseTo(22);
  });

  it('ceils wallpaper rolls', () => {
    expect(calculateWallpaperRolls(25, 5, 0)).toBe(5);
    expect(calculateWallpaperRolls(26, 5, 0)).toBe(6);
  });

  it('subtracts door widths from skirting perimeter', () => {
    expect(calculateSkirtingMetres(4, 5, [{ width: 0.9 }])).toBeCloseTo(17.1);
  });

  it('applies curtain fullness', () => {
    expect(calculateCurtainWidth([1.2, 1.0], 2)).toBeCloseTo(4.4);
  });

  it('calculates bricks and cement sample quantities', () => {
    expect(calculateBrickCount(10, 55, 10)).toBe(Math.ceil(10 * 55 * 1.1));
    expect(calculateCementBags(10, 8, 12)).toBeGreaterThan(0);
  });

  it('builds a complete estimate including structure and exterior', () => {
    const estimate = buildRenovationEstimate({
      projectId: 'p1',
      roomId: 'r1',
      title: 'Living room reno',
      currency: 'PKR',
      roomWidthM: 4,
      roomLengthM: 5,
      roomHeightM: 2.8,
      doorOpenings: [{ width: 0.9, height: 2.1 }],
      windowOpenings: [{ width: 1.2, height: 1.4 }],
      wastagePercent: 10,
      curtainFullness: 2,
      wallPaintPricePerLitre: 1200,
      paintCoverageSqmPerLitre: 10,
      wallpaperPricePerRoll: 3500,
      wallpaperCoverageSqmPerRoll: 5,
      floorTilePricePerSqm: 2500,
      ceilingPricePerSqm: 1800,
      skirtingPricePerMeter: 450,
      curtainPricePerMeterWidth: 2000,
      laborHourlyRate: 1500,
      laborHours: 40,
      additionalCharges: 5000,
      includeStructure: true,
      includeInterior: true,
      includeExterior: true,
    });

    expect(estimate.materials.every((m) => m.isSamplePrice)).toBe(true);
    expect(estimate.labor.every((l) => l.isSamplePrice)).toBe(true);
    expect(estimate.materials.some((m) => m.name.toLowerCase().includes('brick'))).toBe(true);
    expect(estimate.materials.some((m) => m.name.toLowerCase().includes('cement'))).toBe(true);
    expect(estimate.materials.some((m) => /sarya|steel|rebar/i.test(m.name))).toBe(true);
    expect(estimate.materials.some((m) => /bajri|aggregate|gravel/i.test(m.name))).toBe(true);
    expect(estimate.materials.some((m) => m.group === 'Exterior')).toBe(true);
    expect(estimate.countryCode).toBe('PK');
    expect(estimate.countryLabel).toBe('Pakistan');
    expect(estimate.quantityLabels?.steel).toMatch(/sarya/i);
    expect(estimate.variancePercent).toBe(5);
    expect(estimate.grandTotalLow).toBeLessThan(estimate.grandTotal);
    expect(estimate.grandTotalHigh).toBeGreaterThan(estimate.grandTotal);
    expect(estimate.structureSubtotal).toBeGreaterThan(0);
    expect(estimate.interiorSubtotal).toBeGreaterThan(0);
    expect(estimate.exteriorSubtotal).toBeGreaterThan(0);
    expect(estimate.quantitySummary.brickCount).toBeGreaterThan(0);
    expect(estimate.quantitySummary.steelKg).toBeGreaterThan(0);
    expect(estimate.quantitySummary.bajriCft).toBeGreaterThan(0);
    expect(estimate.grandTotal).toBe(
      Math.round(
        (estimate.materialSubtotal + estimate.laborSubtotal + estimate.additionalCharges) * 100,
      ) / 100,
    );
  });

  it('previews room cost from dimensions', () => {
    const preview = previewRoomCost({
      roomWidthM: 3.5,
      roomLengthM: 4,
      roomHeightM: 2.9,
    });
    expect(preview.grandTotal).toBeGreaterThan(0);
    expect(preview.quantitySummary.floorAreaSqm).toBeCloseTo(14);
  });

  it('uses country-local material names for US rates', () => {
    const estimate = buildRenovationEstimate({
      projectId: 'p1',
      roomId: 'r1',
      title: 'US room',
      currency: 'USD',
      countryCode: 'US',
      qualityTier: 'standard',
      roomWidthM: 4,
      roomLengthM: 5,
      roomHeightM: 2.8,
      doorOpenings: [{ width: 0.9, height: 2.1 }],
      windowOpenings: [{ width: 1.2, height: 1.4 }],
      wastagePercent: 10,
      curtainFullness: 2,
      wallPaintPricePerLitre: 0,
      paintCoverageSqmPerLitre: 10,
      wallpaperPricePerRoll: 0,
      wallpaperCoverageSqmPerRoll: 5,
      floorTilePricePerSqm: 0,
      ceilingPricePerSqm: 0,
      skirtingPricePerMeter: 0,
      curtainPricePerMeterWidth: 0,
      laborHourlyRate: 0,
      laborHours: 20,
      additionalCharges: 0,
      includeStructure: true,
      includeInterior: true,
      includeExterior: true,
    });

    expect(estimate.countryCode).toBe('US');
    expect(estimate.quantityLabels?.steel).toMatch(/rebar/i);
    expect(estimate.scopeLabels?.structure).toMatch(/structure/i);
    expect(estimate.materials.some((m) => /rebar/i.test(m.name))).toBe(true);
    expect(estimate.materials.some((m) => /sarya/i.test(m.name))).toBe(false);
  });
});
