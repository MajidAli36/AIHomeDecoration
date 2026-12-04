import type { AreaUnit, LinearUnit, MarlaStandardSqFt } from '@/types/measurement';

const METERS_PER_FOOT = 0.3048;
const METERS_PER_INCH = 0.0254;
const SQFT_PER_SQM = 1 / (METERS_PER_FOOT * METERS_PER_FOOT);
const DEFAULT_MARLA_SQFT: MarlaStandardSqFt = 225;

/** Convert a linear value into metres. */
export function toMetres(value: number, unit: LinearUnit): number {
  switch (unit) {
    case 'm':
      return value;
    case 'cm':
      return value / 100;
    case 'ft':
      return value * METERS_PER_FOOT;
    case 'in':
      return value * METERS_PER_INCH;
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

/** Convert metres into the requested linear unit. */
export function fromMetres(metres: number, unit: LinearUnit): number {
  switch (unit) {
    case 'm':
      return metres;
    case 'cm':
      return metres * 100;
    case 'ft':
      return metres / METERS_PER_FOOT;
    case 'in':
      return metres / METERS_PER_INCH;
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

export function convertLinear(
  value: number,
  from: LinearUnit,
  to: LinearUnit,
): number {
  return fromMetres(toMetres(value, from), to);
}

export function toSquareMetres(
  value: number,
  unit: AreaUnit,
  marlaSqFt: MarlaStandardSqFt = DEFAULT_MARLA_SQFT,
): number {
  switch (unit) {
    case 'm2':
      return value;
    case 'ft2':
      return value * METERS_PER_FOOT * METERS_PER_FOOT;
    case 'marla':
      return value * marlaSqFt * METERS_PER_FOOT * METERS_PER_FOOT;
    case 'kanal':
      return value * 20 * marlaSqFt * METERS_PER_FOOT * METERS_PER_FOOT;
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

export function fromSquareMetres(
  value: number,
  unit: AreaUnit,
  marlaSqFt: MarlaStandardSqFt = DEFAULT_MARLA_SQFT,
): number {
  switch (unit) {
    case 'm2':
      return value;
    case 'ft2':
      return value * SQFT_PER_SQM;
    case 'marla':
      return (value * SQFT_PER_SQM) / marlaSqFt;
    case 'kanal':
      return (value * SQFT_PER_SQM) / (marlaSqFt * 20);
    default: {
      const _exhaustive: never = unit;
      return _exhaustive;
    }
  }
}

export function convertArea(
  value: number,
  from: AreaUnit,
  to: AreaUnit,
  marlaSqFt: MarlaStandardSqFt = DEFAULT_MARLA_SQFT,
): number {
  return fromSquareMetres(toSquareMetres(value, from, marlaSqFt), to, marlaSqFt);
}

export function calculateRectangleArea(width: number, length: number): number {
  return Math.max(0, width) * Math.max(0, length);
}

export function calculateWallArea(
  width: number,
  length: number,
  height: number,
): number {
  const perimeter = 2 * (Math.max(0, width) + Math.max(0, length));
  return perimeter * Math.max(0, height);
}

export function calculateOpeningArea(width: number, height: number): number {
  return Math.max(0, width) * Math.max(0, height);
}

export function calculateNetWallArea(
  wallArea: number,
  openings: Array<{ width: number; height: number }>,
): number {
  const openingTotal = openings.reduce(
    (sum, opening) => sum + calculateOpeningArea(opening.width, opening.height),
    0,
  );
  return Math.max(0, wallArea - openingTotal);
}

export function formatLinear(valueMetres: number, unit: LinearUnit, digits = 2): string {
  return `${fromMetres(valueMetres, unit).toFixed(digits)} ${unit}`;
}

export function formatArea(
  valueSqMetres: number,
  unit: AreaUnit,
  digits = 2,
  marlaSqFt: MarlaStandardSqFt = DEFAULT_MARLA_SQFT,
): string {
  const labels: Record<AreaUnit, string> = {
    m2: 'm²',
    ft2: 'ft²',
    marla: 'marla',
    kanal: 'kanal',
  };
  return `${fromSquareMetres(valueSqMetres, unit, marlaSqFt).toFixed(digits)} ${labels[unit]}`;
}

/** Ensure openings (already metres) and room dims (room unit) share metres before estimates. */
export function roomDimensionsToMetres(input: {
  width: number;
  length: number;
  height: number;
  unit: LinearUnit;
}): { widthM: number; lengthM: number; heightM: number } {
  return {
    widthM: toMetres(input.width, input.unit),
    lengthM: toMetres(input.length, input.unit),
    heightM: toMetres(input.height, input.unit),
  };
}

export function roomDimensionsLabel(
  width: number,
  length: number,
  height: number,
  unit: LinearUnit,
): string {
  return `${width} × ${length} × ${height} ${unit}`;
}
