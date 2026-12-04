/**
 * Sample unit rates (PKR) aligned to Lahore "standard" market_sample card.
 * Used as fallbacks when a city/region rate line is missing.
 * Planning visuals only — not contractor quotes.
 */
export const SAMPLE_RATES_PKR = {
  brickPerPiece: 19,
  /** Standard partition wall (~4.5") — sample qty per m² of wall. */
  bricksPerSqmWall: 55,
  cementBag: 1420,
  /** Masonry cement bags per m² wall (sample). */
  cementBagsPerSqmMasonry: 0.22,
  /** Interior plaster bags per m² (sample). */
  cementBagsPerSqmInteriorPlaster: 0.12,
  /** Exterior plaster bags per m² (sample). */
  cementBagsPerSqmExteriorPlaster: 0.15,
  sandCft: 58,
  sandCftPerCementBag: 4.5,
  aggregateCft: 78,
  aggregateCftPerCementBag: 3,
  /** Steel / sarya Grade 60 sample (PKR/kg). */
  steelKg: 248,
  /** Sample reinforcement allowance for walls / lintels (kg per m² wall). */
  steelKgPerSqmWall: 8,
  interiorPlasterPerSqm: 200,
  exteriorPlasterPerSqm: 240,
  exteriorPaintPerLitre: 1650,
  exteriorPaintCoverageSqmPerLitre: 9,
  wallPaintPerLitre: 1250,
  paintCoverageSqmPerLitre: 10,
  wallpaperPerRoll: 3500,
  wallpaperCoverageSqmPerRoll: 5,
  floorTilePerSqm: 2600,
  ceilingPerSqm: 1800,
  skirtingPerMeter: 450,
  curtainPerMeterWidth: 2000,
  doorInstallEach: 12000,
  windowInstallEach: 8000,
  /** Derived from mason day rate ~3200 / 8h. */
  laborMasonPerHour: 400,
  laborFinisherPerHour: 1600,
  laborHoursPerSqmWall: 0.35,
  laborHoursPerSqmFinish: 0.25,
  wastagePercent: 10,
  additionalCharges: 5000,
} as const;
