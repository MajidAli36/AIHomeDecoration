import { STORAGE_KEYS } from '@/constants/storageKeys';
import { getTemplate } from '@/mocks/buildingTemplates';
import { createSampleHouseProject } from '@/mocks/sampleHouse';
import { asyncStorage } from '@/services/storage';
import type {
  ArchitectureBuilding,
  ArchitectureDevelopment,
  ArchitectureFloor,
  ArchitectureRoom,
  ArchitectureZone,
  IndustryCategoryId,
  PropertyCreationDraft,
} from '@/types/architecture';
import type { HouseProject } from '@/types/house';
import { createId } from '@/utils/id';

async function readDevelopments(): Promise<ArchitectureDevelopment[]> {
  return (await asyncStorage.getItem<ArchitectureDevelopment[]>(STORAGE_KEYS.DEVELOPMENTS)) ?? [];
}

async function writeDevelopments(items: ArchitectureDevelopment[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.DEVELOPMENTS, items);
}

async function readHouses(): Promise<HouseProject[]> {
  return (await asyncStorage.getItem<HouseProject[]>(STORAGE_KEYS.HOUSE_PROJECTS)) ?? [];
}

async function writeHouses(items: HouseProject[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.HOUSE_PROJECTS, items);
}

function stamp() {
  return new Date().toISOString();
}

export const architectureRepository = {
  async listDevelopments(): Promise<ArchitectureDevelopment[]> {
    return readDevelopments();
  },

  async getDevelopment(id: string): Promise<ArchitectureDevelopment | null> {
    const all = await readDevelopments();
    return all.find((d) => d.id === id) ?? null;
  },

  async listHouses(): Promise<HouseProject[]> {
    return readHouses();
  },

  async getHouse(id: string): Promise<HouseProject | null> {
    const all = await readHouses();
    return all.find((h) => h.id === id) ?? null;
  },

  async saveHouse(house: HouseProject): Promise<HouseProject> {
    const all = await readHouses();
    const next = { ...house, updatedAt: stamp(), version: house.version + 1 };
    const idx = all.findIndex((h) => h.id === house.id);
    if (idx >= 0) {
      const copy = [...all];
      copy[idx] = next;
      await writeHouses(copy);
    } else {
      await writeHouses([next, ...all]);
    }
    return next;
  },

  async createFromDraft(draft: PropertyCreationDraft): Promise<{
    development: ArchitectureDevelopment;
    house: HouseProject | null;
  }> {
    if (!draft.categoryId || !draft.buildingTypeId || !draft.title.trim()) {
      throw new Error('Category, building type and title are required.');
    }
    const template = getTemplate(draft.buildingTypeId);
    if (!template) throw new Error('Template not found.');

    const now = stamp();
    const developmentId = createId('dev');
    const siteId = createId('site');
    const buildingId = createId('bld');

    const floors: ArchitectureFloor[] = [];
    const zones: ArchitectureZone[] = [];
    const rooms: ArchitectureRoom[] = [];

    const floorCount = Math.max(1, draft.floors || template.suggestedFloors);
    for (let i = 0; i < floorCount; i += 1) {
      const floorId = createId('fl');
      const zoneId = createId('zone');
      floors.push({
        id: floorId,
        buildingId,
        name: i === 0 ? 'Ground floor' : `Floor ${i}`,
        levelIndex: i,
        elevationM: i * 3.1,
        zoneIds: [zoneId],
        visible: true,
      });
      const floorSpaces =
        i === 0
          ? template.spaces.filter((s) => (draft.selectedSpaceIds.length ? draft.selectedSpaceIds.includes(s.id) : true))
          : template.spaces.filter((s) => s.suggestedHeightM > 0.5).slice(0, 4);

      const roomIds: string[] = [];
      floorSpaces.forEach((space, idx) => {
        const roomId = createId('aroom');
        roomIds.push(roomId);
        rooms.push({
          id: roomId,
          zoneId,
          floorId,
          buildingId,
          name: space.name,
          spaceType: space.name,
          widthM: space.suggestedWidthM,
          depthM: space.suggestedDepthM,
          heightM: space.suggestedHeightM,
          wallColour: '#EAF5FF',
          floorColour: '#D9E2EC',
          ceilingColour: '#FFFFFF',
        });
        void idx;
      });

      zones.push({
        id: zoneId,
        floorId,
        buildingId,
        name: i === 0 ? 'Main zone' : `Zone ${i}`,
        kind: draft.categoryId === 'residential' ? 'unit' : 'department',
        roomIds,
      });
    }

    const building: ArchitectureBuilding = {
      id: buildingId,
      siteId,
      name: draft.title.trim(),
      categoryId: draft.categoryId,
      buildingTypeId: template.id,
      buildingTypeName: template.name,
      floors,
      zones,
      rooms,
      houseProjectId: null,
      exteriorNotes: template.disclaimer,
      createdAt: now,
      updatedAt: now,
    };

    let house: HouseProject | null = null;
    if (draft.categoryId === 'residential' || draft.categoryId === 'mixed_use' || draft.categoryId === 'hospitality') {
      house = createSampleHouseProject(`${draft.title.trim()} — Walkthrough`);
      house = await this.saveHouse(house);
      building.houseProjectId = house.id;
    }

    const development: ArchitectureDevelopment = {
      id: developmentId,
      title: draft.title.trim(),
      categoryId: draft.categoryId,
      description: draft.description.trim() || template.description,
      sites: [
        {
          id: siteId,
          developmentId,
          name: 'Primary site',
          plotWidthM: draft.plotWidthM || 40,
          plotDepthM: draft.plotDepthM || 30,
          address: draft.address.trim() || 'Local mock site',
          buildingIds: [buildingId],
        },
      ],
      buildings: [building],
      linkedProjectId: null,
      version: 1,
      createdAt: now,
      updatedAt: now,
      status: 'draft',
    };

    const all = await readDevelopments();
    await writeDevelopments([development, ...all]);
    return { development, house };
  },

  async removeDevelopment(id: string): Promise<void> {
    const all = await readDevelopments();
    await writeDevelopments(all.filter((d) => d.id !== id));
  },
};

export const DEFAULT_CREATION_DRAFT: PropertyCreationDraft = {
  step: 1,
  categoryId: null,
  buildingTypeId: null,
  title: '',
  description: '',
  address: '',
  plotWidthM: 40,
  plotDepthM: 30,
  floors: 2,
  selectedSpaceIds: [],
};

export type { IndustryCategoryId };
