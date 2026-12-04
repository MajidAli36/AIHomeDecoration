export interface RoomFootprint {
  widthM: number;
  lengthM: number;
}

export interface FurnitureFootprint {
  widthCm: number;
  depthCm: number;
  rotationDeg?: number;
}

export type FitStatus = 'fits' | 'tight' | 'no';

export interface FitCheckResult {
  fits: boolean;
  status: FitStatus;
  requiredWidthM: number;
  requiredDepthM: number;
  roomWidthM: number;
  roomLengthM: number;
  clearanceM: { width: number; depth: number };
  message: string;
}

function rotatedFootprint(widthCm: number, depthCm: number, rotationDeg = 0) {
  const radians = ((rotationDeg % 180) * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(radians));
  const absSin = Math.abs(Math.sin(radians));
  const widthM = (widthCm * absCos + depthCm * absSin) / 100;
  const depthM = (widthCm * absSin + depthCm * absCos) / 100;
  return { widthM, depthM };
}

/**
 * Checks whether a furniture piece fits inside a room footprint.
 * Does not account for other placed objects — pairwise collision is separate.
 */
export function checkFurnitureFit(
  room: RoomFootprint,
  furniture: FurnitureFootprint,
): FitCheckResult {
  const { widthM, depthM } = rotatedFootprint(
    furniture.widthCm,
    furniture.depthCm,
    furniture.rotationDeg ?? 0,
  );

  const fitsWidth = widthM <= room.widthM;
  const fitsDepth = depthM <= room.lengthM;
  const fits = fitsWidth && fitsDepth;
  const clearance = {
    width: room.widthM - widthM,
    depth: room.lengthM - depthM,
  };
  const tight =
    fits && (clearance.width < 0.3 || clearance.depth < 0.3);
  const status: FitStatus = !fits ? 'no' : tight ? 'tight' : 'fits';

  return {
    fits,
    status,
    requiredWidthM: widthM,
    requiredDepthM: depthM,
    roomWidthM: room.widthM,
    roomLengthM: room.lengthM,
    clearanceM: clearance,
    message:
      status === 'fits'
        ? 'Fits within the room footprint.'
        : status === 'tight'
          ? 'Tight fit — under 30 cm clearance on at least one side.'
          : 'Does not fit — rotate or choose a smaller piece.',
  };
}

export function canPlaceAt(
  room: RoomFootprint,
  furniture: FurnitureFootprint,
  x: number,
  z: number,
): boolean {
  const { widthM, depthM } = rotatedFootprint(
    furniture.widthCm,
    furniture.depthCm,
    furniture.rotationDeg ?? 0,
  );
  const halfW = widthM / 2;
  const halfD = depthM / 2;
  return (
    x - halfW >= 0 &&
    x + halfW <= room.widthM &&
    z - halfD >= 0 &&
    z + halfD <= room.lengthM
  );
}
