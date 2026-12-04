/** Camera helpers for the 3D Room Viewer (expo-gl MVP). */

export type EditorCameraMode = 'perspective' | 'top';

export interface CameraPose {
  eye: [number, number, number];
  center: [number, number, number];
  up: [number, number, number];
  fovyDeg: number;
}

/**
 * Auto-fit: room centered, ~30° elevation, ~45° azimuth.
 * Distance scales with room diagonal so the full room fits in frame.
 */
export function fitRoomCamera(
  roomW: number,
  roomL: number,
  roomH: number,
  mode: EditorCameraMode = 'perspective',
): CameraPose {
  const cx = roomW / 2;
  const cz = roomL / 2;
  const cy = roomH * 0.32;
  const diagonal = Math.hypot(roomW, roomL, roomH);

  if (mode === 'top') {
    return {
      eye: [cx, Math.max(roomH * 2.4, diagonal * 1.1), cz + 0.01],
      center: [cx, 0, cz],
      up: [0, 0, -1],
      fovyDeg: 52,
    };
  }

  const elevationRad = (30 * Math.PI) / 180;
  const azimuthRad = (45 * Math.PI) / 180;
  const distance = Math.max(diagonal * 1.15, Math.max(roomW, roomL) * 1.6);

  const eye: [number, number, number] = [
    cx + Math.cos(azimuthRad) * Math.cos(elevationRad) * distance,
    cy + Math.sin(elevationRad) * distance,
    cz + Math.sin(azimuthRad) * Math.cos(elevationRad) * distance,
  ];

  return {
    eye,
    center: [cx, cy, cz],
    up: [0, 1, 0],
    fovyDeg: 42,
  };
}
