import { create } from 'zustand';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type {
  EditorSceneState,
  EditorTool,
  PaintZone,
  PlacedFixture,
  PlacedFurniture,
  WallId,
} from '@/types/editor';
import type { FixtureCatalogueItem } from '@/types/fixture';
import type { FurnitureItem } from '@/types/furniture';
import type { MaterialItem } from '@/types/material';
import { createId } from '@/utils/id';
import { canPlaceAt } from '@/utils/furnitureFit';

interface EditorState {
  scene: EditorSceneState | null;
  past: EditorSceneState[];
  future: EditorSceneState[];
  loadScene: (input: {
    projectId: string;
    roomId: string;
    roomWidthM: number;
    roomLengthM: number;
    roomHeightM: number;
  }) => Promise<void>;
  setTool: (tool: EditorTool) => void;
  setActiveWall: (wall: WallId) => void;
  applyMaterial: (material: MaterialItem) => void;
  setWallColour: (colour: string) => void;
  setFloorColour: (colour: string) => void;
  setCeilingColour: (colour: string) => void;
  setLighting: (lighting: EditorSceneState['surfaces']['lighting']) => void;
  addFurniture: (item: FurnitureItem) => { ok: boolean; message: string };
  selectFurniture: (id: string | null) => void;
  rotateSelected: (deltaDeg?: number) => void;
  moveSelected: (x: number, z: number) => { ok: boolean; message: string };
  removeSelected: () => void;
  addFixture: (
    item: FixtureCatalogueItem,
    wall?: WallId,
  ) => { ok: boolean; message: string };
  selectFixture: (id: string | null) => void;
  moveFixture: (id: string, u: number, v: number) => void;
  removeFixture: (id?: string) => void;
  setPaintZone: (input: {
    wall: WallId;
    colour: string;
    materialId?: string | null;
    materialName?: string | null;
    label?: string;
  }) => void;
  clearPaintZone: (wall: WallId) => void;
  undo: () => void;
  redo: () => void;
  saveScene: () => Promise<void>;
}

function defaultScene(input: {
  projectId: string;
  roomId: string;
  roomWidthM: number;
  roomLengthM: number;
  roomHeightM: number;
}): EditorSceneState {
  return {
    projectId: input.projectId,
    roomId: input.roomId,
    roomWidthM: input.roomWidthM,
    roomLengthM: input.roomLengthM,
    roomHeightM: input.roomHeightM,
    surfaces: {
      wallColour: '#EAF5FF',
      floorColour: '#D9E2EC',
      ceilingColour: '#FFFFFF',
      wallMaterialId: null,
      floorMaterialId: null,
      ceilingMaterialId: null,
      lighting: 'ambient',
    },
    furniture: [],
    fixtures: [],
    paintZones: [],
    selectedFurnitureId: null,
    selectedFixtureId: null,
    activeWall: 'north',
    activeTool: 'select',
    updatedAt: new Date().toISOString(),
  };
}

function normalizeScene(
  saved: EditorSceneState,
  input: {
    roomWidthM: number;
    roomLengthM: number;
    roomHeightM: number;
  },
): EditorSceneState {
  return {
    ...defaultScene({
      projectId: saved.projectId,
      roomId: saved.roomId,
      ...input,
    }),
    ...saved,
    roomWidthM: input.roomWidthM,
    roomLengthM: input.roomLengthM,
    roomHeightM: input.roomHeightM,
    fixtures: saved.fixtures ?? [],
    paintZones: saved.paintZones ?? [],
    selectedFixtureId: saved.selectedFixtureId ?? null,
    activeWall: saved.activeWall ?? 'north',
  };
}

function commit(set: (fn: (state: EditorState) => Partial<EditorState>) => void, next: EditorSceneState) {
  set((state) => ({
    past: state.scene ? [...state.past.slice(-29), state.scene] : state.past,
    future: [],
    scene: { ...next, updatedAt: new Date().toISOString() },
  }));
}

export const useEditorStore = create<EditorState>((set, get) => ({
  scene: null,
  past: [],
  future: [],

  loadScene: async (input) => {
    const key = `${STORAGE_KEYS.EDITOR_SCENES}:${input.roomId}`;
    const saved = await asyncStorage.getItem<EditorSceneState>(key);
    set({
      scene: saved
        ? normalizeScene(saved, input)
        : defaultScene(input),
      past: [],
      future: [],
    });
  },

  setTool: (tool) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, activeTool: tool });
  },

  setActiveWall: (wall) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, activeWall: wall });
  },

  applyMaterial: (material) => {
    const scene = get().scene;
    if (!scene) return;
    const surfaces = { ...scene.surfaces };
    let paintZones = scene.paintZones ?? [];
    if (material.surface === 'wall' || material.surface === 'accent') {
      surfaces.wallColour = material.colour;
      surfaces.wallMaterialId = material.id;
      const zone: PaintZone = {
        id: createId('paint'),
        wall: scene.activeWall,
        colour: material.colour,
        materialId: material.id,
        materialName: material.name,
        label: material.name,
      };
      paintZones = [
        ...paintZones.filter((z) => z.wall !== scene.activeWall),
        zone,
      ];
    } else if (material.surface === 'floor') {
      surfaces.floorColour = material.colour;
      surfaces.floorMaterialId = material.id;
    } else if (material.surface === 'ceiling') {
      surfaces.ceilingColour = material.colour;
      surfaces.ceilingMaterialId = material.id;
    } else {
      surfaces.wallColour = material.colour;
      surfaces.wallMaterialId = material.id;
    }
    commit(set, { ...scene, surfaces, paintZones });
  },

  setWallColour: (colour) => {
    const scene = get().scene;
    if (!scene) return;
    const zone: PaintZone = {
      id: createId('paint'),
      wall: scene.activeWall,
      colour,
      materialId: null,
      materialName: null,
      label: 'Wall paint',
    };
    commit(set, {
      ...scene,
      surfaces: { ...scene.surfaces, wallColour: colour },
      paintZones: [
        ...(scene.paintZones ?? []).filter((z) => z.wall !== scene.activeWall),
        zone,
      ],
    });
  },
  setFloorColour: (colour) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, surfaces: { ...scene.surfaces, floorColour: colour } });
  },
  setCeilingColour: (colour) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, surfaces: { ...scene.surfaces, ceilingColour: colour } });
  },
  setLighting: (lighting) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, surfaces: { ...scene.surfaces, lighting } });
  },

  addFurniture: (item) => {
    const scene = get().scene;
    if (!scene) return { ok: false, message: 'No editor scene loaded.' };

    const placed: PlacedFurniture = {
      id: createId('place'),
      furnitureId: item.id,
      name: item.name,
      x: scene.roomWidthM / 2,
      z: scene.roomLengthM / 2,
      rotationDeg: 0,
      widthCm: item.widthCm,
      depthCm: item.depthCm,
      heightCm: item.heightCm,
      colour: '#64A9E8',
    };

    const fits = canPlaceAt(
      { widthM: scene.roomWidthM, lengthM: scene.roomLengthM },
      { widthCm: placed.widthCm, depthCm: placed.depthCm, rotationDeg: placed.rotationDeg },
      placed.x,
      placed.z,
    );

    if (!fits) {
      return { ok: false, message: 'Furniture does not fit in this room footprint.' };
    }

    commit(set, {
      ...scene,
      furniture: [...scene.furniture, placed],
      selectedFurnitureId: placed.id,
      selectedFixtureId: null,
      activeTool: 'select',
    });
    return { ok: true, message: 'Furniture placed at room centre.' };
  },

  selectFurniture: (id) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, selectedFurnitureId: id, selectedFixtureId: null });
  },

  rotateSelected: (deltaDeg = 15) => {
    const scene = get().scene;
    if (!scene?.selectedFurnitureId) return;
    commit(set, {
      ...scene,
      furniture: scene.furniture.map((item) =>
        item.id === scene.selectedFurnitureId
          ? { ...item, rotationDeg: (item.rotationDeg + deltaDeg) % 360 }
          : item,
      ),
    });
  },

  moveSelected: (x, z) => {
    const scene = get().scene;
    if (!scene?.selectedFurnitureId) {
      return { ok: false, message: 'Select furniture first.' };
    }
    const current = scene.furniture.find((f) => f.id === scene.selectedFurnitureId);
    if (!current) return { ok: false, message: 'Furniture not found.' };

    const ok = canPlaceAt(
      { widthM: scene.roomWidthM, lengthM: scene.roomLengthM },
      {
        widthCm: current.widthCm,
        depthCm: current.depthCm,
        rotationDeg: current.rotationDeg,
      },
      x,
      z,
    );
    if (!ok) return { ok: false, message: 'Placement is outside the room.' };

    commit(set, {
      ...scene,
      furniture: scene.furniture.map((item) =>
        item.id === current.id ? { ...item, x, z } : item,
      ),
    });
    return { ok: true, message: 'Moved.' };
  },

  removeSelected: () => {
    const scene = get().scene;
    if (!scene?.selectedFurnitureId) return;
    commit(set, {
      ...scene,
      furniture: scene.furniture.filter((f) => f.id !== scene.selectedFurnitureId),
      selectedFurnitureId: null,
    });
  },

  addFixture: (item, wall) => {
    const scene = get().scene;
    if (!scene) return { ok: false, message: 'No editor scene loaded.' };
    const targetWall = wall ?? scene.activeWall;
    const placed: PlacedFixture = {
      id: createId('fix'),
      fixtureId: item.id,
      name: item.name,
      category: item.category,
      wall: targetWall,
      u: 0.35 + Math.random() * 0.3,
      v: item.category === 'electrical' || item.category === 'controls' ? 0.45 : 0.55,
      widthCm: item.widthCm,
      heightCm: item.heightCm,
      colour: item.colour,
      badge: item.badge,
    };
    commit(set, {
      ...scene,
      fixtures: [...(scene.fixtures ?? []), placed],
      selectedFixtureId: placed.id,
      selectedFurnitureId: null,
      activeWall: targetWall,
      activeTool: 'fixtures',
    });
    return { ok: true, message: `${item.name} placed on ${targetWall} wall (mock).` };
  },

  selectFixture: (id) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, { ...scene, selectedFixtureId: id, selectedFurnitureId: null });
  },

  moveFixture: (id, u, v) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, {
      ...scene,
      fixtures: (scene.fixtures ?? []).map((f) =>
        f.id === id
          ? {
              ...f,
              u: Math.min(0.95, Math.max(0.05, u)),
              v: Math.min(0.95, Math.max(0.05, v)),
            }
          : f,
      ),
    });
  },

  removeFixture: (id) => {
    const scene = get().scene;
    if (!scene) return;
    const target = id ?? scene.selectedFixtureId;
    if (!target) return;
    commit(set, {
      ...scene,
      fixtures: (scene.fixtures ?? []).filter((f) => f.id !== target),
      selectedFixtureId: scene.selectedFixtureId === target ? null : scene.selectedFixtureId,
    });
  },

  setPaintZone: ({ wall, colour, materialId, materialName, label }) => {
    const scene = get().scene;
    if (!scene) return;
    const zone: PaintZone = {
      id: createId('paint'),
      wall,
      colour,
      materialId: materialId ?? null,
      materialName: materialName ?? null,
      label: label ?? 'Wall paint',
    };
    commit(set, {
      ...scene,
      surfaces: {
        ...scene.surfaces,
        wallColour: colour,
        wallMaterialId: materialId ?? scene.surfaces.wallMaterialId,
      },
      paintZones: [
        ...(scene.paintZones ?? []).filter((z) => z.wall !== wall),
        zone,
      ],
      activeWall: wall,
    });
  },

  clearPaintZone: (wall) => {
    const scene = get().scene;
    if (!scene) return;
    commit(set, {
      ...scene,
      paintZones: (scene.paintZones ?? []).filter((z) => z.wall !== wall),
    });
  },

  undo: () => {
    const { past, scene, future } = get();
    if (!scene || past.length === 0) return;
    const previous = past[past.length - 1]!;
    set({
      scene: previous,
      past: past.slice(0, -1),
      future: [scene, ...future],
    });
  },

  redo: () => {
    const { past, scene, future } = get();
    if (!scene || future.length === 0) return;
    const next = future[0]!;
    set({
      scene: next,
      past: [...past, scene],
      future: future.slice(1),
    });
  },

  saveScene: async () => {
    const scene = get().scene;
    if (!scene) return;
    const key = `${STORAGE_KEYS.EDITOR_SCENES}:${scene.roomId}`;
    await asyncStorage.setItem(key, scene);
  },
}));
