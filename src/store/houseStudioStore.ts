import { create } from 'zustand';

import type {
  HouseCameraState,
  HouseLightingState,
  HouseProject,
  HouseViewMode,
  HouseRoomNode,
} from '@/types/house';
import { clampEyeToFloorRooms, navigateToRoom } from '@/utils/houseGraph';

interface HouseStudioState {
  house: HouseProject | null;
  selectedObject:
    | { kind: 'room'; id: string }
    | { kind: 'furniture'; roomId: string; id: string }
    | null;
  loadHouse: (house: HouseProject) => void;
  setMode: (mode: HouseViewMode) => void;
  setActiveFloor: (floorId: string) => void;
  setActiveRoom: (roomId: string) => void;
  toggleFloorVisible: (floorId: string) => void;
  orbit: (yawDelta: number, pitchDelta: number, distanceDelta?: number) => void;
  walkMove: (forward: number, strafe: number) => void;
  look: (yawDelta: number, pitchDelta: number) => void;
  goToConnectedRoom: (toRoomId: string) => { ok: boolean; message: string };
  setLighting: (partial: Partial<HouseLightingState>) => void;
  paintActiveRoom: (surface: 'wall' | 'floor' | 'ceiling', colour: string) => void;
  moveFurniture: (roomId: string, furnitureId: string, x: number, z: number) => void;
  rotateFurniture: (roomId: string, furnitureId: string, deltaDeg: number) => void;
  selectObject: (selection: HouseStudioState['selectedObject']) => void;
  getActiveRoom: () => HouseRoomNode | null;
  snapshot: () => HouseProject | null;
}

export const useHouseStudioStore = create<HouseStudioState>((set, get) => ({
  house: null,
  selectedObject: null,

  loadHouse: (house) => set({ house: structuredClone(house), selectedObject: null }),

  setMode: (mode) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        camera: { ...house.camera, mode },
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setActiveFloor: (floorId) => {
    const house = get().house;
    if (!house) return;
    const room = house.rooms.find((r) => r.floorId === floorId);
    set({
      house: {
        ...house,
        camera: {
          ...house.camera,
          activeFloorId: floorId,
          activeRoomId: room?.id ?? house.camera.activeRoomId,
        },
      },
    });
  },

  setActiveRoom: (roomId) => {
    const house = get().house;
    if (!house) return;
    const room = house.rooms.find((r) => r.id === roomId);
    if (!room) return;
    const cam: HouseCameraState = {
      ...house.camera,
      activeRoomId: roomId,
      activeFloorId: room.floorId,
      eyeX: room.footprint.x + room.footprint.width / 2,
      eyeZ: room.footprint.z + room.footprint.depth / 2,
      eyeY: Math.min(1.6, room.ceilingHeightM * 0.55 || 1.6),
    };
    set({ house: { ...house, camera: cam } });
  },

  toggleFloorVisible: (floorId) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        floors: house.floors.map((f) =>
          f.id === floorId ? { ...f, visible: !f.visible } : f,
        ),
      },
    });
  },

  orbit: (yawDelta, pitchDelta, distanceDelta = 0) => {
    const house = get().house;
    if (!house) return;
    const pitch = Math.min(80, Math.max(5, house.camera.pitchDeg + pitchDelta));
    const distance = Math.min(40, Math.max(8, house.camera.distance + distanceDelta));
    set({
      house: {
        ...house,
        camera: {
          ...house.camera,
          yawDeg: (house.camera.yawDeg + yawDelta) % 360,
          pitchDeg: pitch,
          distance,
        },
      },
    });
  },

  walkMove: (forward, strafe) => {
    const house = get().house;
    if (!house) return;
    const yaw = (house.camera.yawDeg * Math.PI) / 180;
    const dx = Math.sin(yaw) * forward + Math.cos(yaw) * strafe;
    const dz = Math.cos(yaw) * forward - Math.sin(yaw) * strafe;
    const nextX = house.camera.eyeX + dx;
    const nextZ = house.camera.eyeZ + dz;
    const floorId = house.camera.activeFloorId ?? house.floors[0]?.id ?? '';
    const clamped = clampEyeToFloorRooms(house, floorId, nextX, nextZ);
    set({
      house: {
        ...house,
        camera: {
          ...house.camera,
          eyeX: clamped.x,
          eyeZ: clamped.z,
        },
      },
    });
  },

  look: (yawDelta, pitchDelta) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        camera: {
          ...house.camera,
          yawDeg: (house.camera.yawDeg + yawDelta) % 360,
          pitchDeg: Math.min(80, Math.max(-20, house.camera.pitchDeg + pitchDelta)),
        },
      },
    });
  },

  goToConnectedRoom: (toRoomId) => {
    const house = get().house;
    if (!house || !house.camera.activeRoomId) {
      return { ok: false, message: 'No active room.' };
    }
    const result = navigateToRoom(house, house.camera.activeRoomId, toRoomId);
    if (result.ok) {
      get().setActiveRoom(toRoomId);
    }
    return { ok: result.ok, message: result.message };
  },

  setLighting: (partial) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        lighting: { ...house.lighting, ...partial },
        updatedAt: new Date().toISOString(),
      },
    });
  },

  paintActiveRoom: (surface, colour) => {
    const house = get().house;
    const roomId = house?.camera.activeRoomId;
    if (!house || !roomId) return;
    set({
      house: {
        ...house,
        rooms: house.rooms.map((r) => {
          if (r.id !== roomId) return r;
          if (surface === 'wall') return { ...r, wallColour: colour };
          if (surface === 'floor') return { ...r, floorColour: colour };
          return { ...r, ceilingColour: colour };
        }),
        updatedAt: new Date().toISOString(),
      },
    });
  },

  moveFurniture: (roomId, furnitureId, x, z) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        rooms: house.rooms.map((r) =>
          r.id !== roomId
            ? r
            : {
                ...r,
                furniture: r.furniture.map((f) =>
                  f.id === furnitureId ? { ...f, x, z } : f,
                ),
              },
        ),
      },
    });
  },

  rotateFurniture: (roomId, furnitureId, deltaDeg) => {
    const house = get().house;
    if (!house) return;
    set({
      house: {
        ...house,
        rooms: house.rooms.map((r) =>
          r.id !== roomId
            ? r
            : {
                ...r,
                furniture: r.furniture.map((f) =>
                  f.id === furnitureId
                    ? { ...f, rotationDeg: (f.rotationDeg + deltaDeg) % 360 }
                    : f,
                ),
              },
        ),
      },
    });
  },

  selectObject: (selection) => set({ selectedObject: selection }),

  getActiveRoom: () => {
    const house = get().house;
    if (!house?.camera.activeRoomId) return null;
    return house.rooms.find((r) => r.id === house.camera.activeRoomId) ?? null;
  },

  snapshot: () => get().house,
}));
