import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type { Project, ProjectInput } from '@/types/project';
import type { Room, RoomInput, RoomPhoto } from '@/types/room';
import type { MeasurementSet } from '@/types/measurement';
import { createId } from '@/utils/id';
import {
  calculateNetWallArea,
  calculateRectangleArea,
  calculateWallArea,
  toMetres,
} from '@/utils/measurements';

const SEED_COVER =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80';

function nowIso(): string {
  return new Date().toISOString();
}

function buildMeasurementSet(room: Room): MeasurementSet {
  const widthM = toMetres(room.width, room.unit);
  const lengthM = toMetres(room.length, room.unit);
  const heightM = toMetres(room.height, room.unit);
  const floorArea = calculateRectangleArea(widthM, lengthM);
  const wallArea = calculateWallArea(widthM, lengthM, heightM);
  const openings = [
    {
      id: createId('opening'),
      type: 'door' as const,
      width: 0.9,
      height: 2.1,
      source: 'manual' as const,
      confidence: 1,
      status: 'estimated' as const,
    },
    {
      id: createId('opening'),
      type: 'window' as const,
      width: 1.2,
      height: 1.4,
      source: 'manual' as const,
      confidence: 1,
      status: 'estimated' as const,
    },
  ];
  const netWall = calculateNetWallArea(wallArea, openings);

  return {
    id: createId('meas'),
    roomId: room.id,
    wallWidth: widthM,
    wallHeight: heightM,
    wallArea: netWall,
    floorArea,
    ceilingArea: floorArea,
    openings,
    items: [
      {
        id: createId('mv'),
        label: 'Room width',
        originalValue: widthM,
        verifiedValue: widthM,
        source: 'manual',
        confidence: 1,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Room length',
        originalValue: lengthM,
        verifiedValue: lengthM,
        source: 'manual',
        confidence: 1,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Room height',
        originalValue: heightM,
        verifiedValue: heightM,
        source: 'manual',
        confidence: 1,
        status: 'estimated',
        kind: 'linear',
      },
      {
        id: createId('mv'),
        label: 'Floor area',
        originalValue: floorArea,
        verifiedValue: floorArea,
        source: 'calculated',
        confidence: 1,
        status: 'estimated',
        kind: 'area',
      },
      {
        id: createId('mv'),
        label: 'Net wall area',
        originalValue: netWall,
        verifiedValue: netWall,
        source: 'calculated',
        confidence: 1,
        status: 'estimated',
        kind: 'area',
      },
    ],
    displayUnit: room.unit === 'ft' || room.unit === 'in' ? 'ft' : 'm',
    verified: false,
    updatedAt: nowIso(),
  };
}

function seedProjects(): Project[] {
  const projectId = 'proj_seed_skyline';
  const roomId = 'room_seed_living';
  const stamp = nowIso();
  const room: Room = {
    id: roomId,
    projectId,
    name: 'Living room',
    roomType: 'Living room',
    width: 4.5,
    length: 6,
    height: 2.8,
    unit: 'm',
    notes: 'Seed room for demo flows.',
    photos: [
      {
        id: 'photo_seed_1',
        uri: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80',
        createdAt: stamp,
        source: 'gallery',
      },
    ],
    scanId: null,
    createdAt: stamp,
    updatedAt: stamp,
  };
  room.measurements = buildMeasurementSet(room);

  return [
    {
      id: projectId,
      title: 'Skyline Apartment',
      description: 'Primary residence redesign across living spaces.',
      propertyType: 'Apartment',
      location: 'Lahore',
      status: 'In progress',
      coverUri: SEED_COVER,
      photoUris: [SEED_COVER],
      rooms: [room],
      createdAt: stamp,
      updatedAt: stamp,
    },
  ];
}

async function readProjects(): Promise<Project[]> {
  const existing = await asyncStorage.getItem<Project[]>(STORAGE_KEYS.PROJECTS);
  if (existing && existing.length > 0) {
    return existing;
  }
  const seeded = seedProjects();
  await asyncStorage.setItem(STORAGE_KEYS.PROJECTS, seeded);
  return seeded;
}

async function writeProjects(projects: Project[]): Promise<Project[]> {
  await asyncStorage.setItem(STORAGE_KEYS.PROJECTS, projects);
  return projects;
}

export const projectRepository = {
  async list(): Promise<Project[]> {
    return readProjects();
  },

  async getById(id: string): Promise<Project | null> {
    const projects = await readProjects();
    return projects.find((p) => p.id === id) ?? null;
  },

  async create(input: ProjectInput): Promise<Project> {
    const projects = await readProjects();
    const stamp = nowIso();
    const project: Project = {
      id: createId('proj'),
      title: input.title.trim(),
      description: input.description.trim(),
      propertyType: input.propertyType,
      location: input.location.trim(),
      status: input.status ?? 'Draft',
      coverUri: input.coverUri ?? null,
      photoUris: input.photoUris ?? [],
      rooms: [],
      createdAt: stamp,
      updatedAt: stamp,
    };
    await writeProjects([project, ...projects]);
    return project;
  },

  async update(id: string, input: Partial<ProjectInput>): Promise<Project> {
    const projects = await readProjects();
    const index = projects.findIndex((p) => p.id === id);
    if (index < 0) {
      throw new Error('Project not found');
    }
    const current = projects[index]!;
    const updated: Project = {
      ...current,
      title: input.title?.trim() ?? current.title,
      description: input.description?.trim() ?? current.description,
      propertyType: input.propertyType ?? current.propertyType,
      location: input.location?.trim() ?? current.location,
      status: input.status ?? current.status,
      coverUri: input.coverUri !== undefined ? input.coverUri : current.coverUri,
      photoUris: input.photoUris ?? current.photoUris,
      updatedAt: nowIso(),
    };
    const next = [...projects];
    next[index] = updated;
    await writeProjects(next);
    return updated;
  },

  async remove(id: string): Promise<void> {
    const projects = await readProjects();
    await writeProjects(projects.filter((p) => p.id !== id));
  },

  async addRoom(projectId: string, input: RoomInput): Promise<Room> {
    const projects = await readProjects();
    const index = projects.findIndex((p) => p.id === projectId);
    if (index < 0) {
      throw new Error('Project not found');
    }
    const stamp = nowIso();
    const room: Room = {
      id: createId('room'),
      projectId,
      name: input.name.trim(),
      roomType: input.roomType,
      width: input.width,
      length: input.length,
      height: input.height,
      unit: input.unit,
      notes: input.notes?.trim() ?? '',
      photos: [],
      scanId: null,
      createdAt: stamp,
      updatedAt: stamp,
    };
    room.measurements = buildMeasurementSet(room);

    const project = projects[index]!;
    const updated: Project = {
      ...project,
      rooms: [...project.rooms, room],
      updatedAt: stamp,
    };
    const next = [...projects];
    next[index] = updated;
    await writeProjects(next);
    return room;
  },

  async updateRoom(
    projectId: string,
    roomId: string,
    input: Partial<RoomInput> & {
      photos?: RoomPhoto[];
      measurements?: MeasurementSet;
      scanId?: string | null;
    },
  ): Promise<Room> {
    const projects = await readProjects();
    const pIndex = projects.findIndex((p) => p.id === projectId);
    if (pIndex < 0) {
      throw new Error('Project not found');
    }
    const project = projects[pIndex]!;
    const rIndex = project.rooms.findIndex((r) => r.id === roomId);
    if (rIndex < 0) {
      throw new Error('Room not found');
    }
    const current = project.rooms[rIndex]!;
    const stamp = nowIso();
    const updatedRoom: Room = {
      ...current,
      name: input.name?.trim() ?? current.name,
      roomType: input.roomType ?? current.roomType,
      width: input.width ?? current.width,
      length: input.length ?? current.length,
      height: input.height ?? current.height,
      unit: input.unit ?? current.unit,
      notes: input.notes !== undefined ? input.notes.trim() : current.notes,
      photos: input.photos ?? current.photos,
      measurements: input.measurements ?? current.measurements,
      scanId: input.scanId !== undefined ? input.scanId : current.scanId,
      updatedAt: stamp,
    };

    if (
      input.width !== undefined ||
      input.length !== undefined ||
      input.height !== undefined ||
      input.unit !== undefined
    ) {
      updatedRoom.measurements = buildMeasurementSet(updatedRoom);
    }

    const rooms = [...project.rooms];
    rooms[rIndex] = updatedRoom;
    const next = [...projects];
    next[pIndex] = { ...project, rooms, updatedAt: stamp };
    await writeProjects(next);
    return updatedRoom;
  },

  async removeRoom(projectId: string, roomId: string): Promise<void> {
    const projects = await readProjects();
    const pIndex = projects.findIndex((p) => p.id === projectId);
    if (pIndex < 0) {
      throw new Error('Project not found');
    }
    const project = projects[pIndex]!;
    const next = [...projects];
    next[pIndex] = {
      ...project,
      rooms: project.rooms.filter((r) => r.id !== roomId),
      updatedAt: nowIso(),
    };
    await writeProjects(next);
  },

  async getRoom(projectId: string, roomId: string): Promise<Room | null> {
    const project = await this.getById(projectId);
    return project?.rooms.find((r) => r.id === roomId) ?? null;
  },
};
