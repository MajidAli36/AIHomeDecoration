import { projectApi } from '@/services/api/projectApi';
import { roomApi } from '@/services/api/roomApi';
import type { Project, ProjectInput } from '@/types/project';
import type { Room, RoomInput, RoomPhoto } from '@/types/room';
import type { MeasurementSet } from '@/types/measurement';

export interface ProjectsService {
  list: () => Promise<Project[]>;
  create: (input: ProjectInput) => Promise<Project>;
  getById: (id: string) => Promise<Project>;
  update: (id: string, input: Partial<ProjectInput>) => Promise<Project>;
  remove: (id: string) => Promise<void>;
  addRoom: (projectId: string, input: RoomInput) => Promise<Room>;
  updateRoom: (
    projectId: string,
    roomId: string,
    input: Partial<RoomInput> & {
      photos?: RoomPhoto[];
      measurements?: MeasurementSet;
      scanId?: string | null;
    },
  ) => Promise<Room>;
  deleteRoom: (projectId: string, roomId: string) => Promise<void>;
}

export const projectsService: ProjectsService = {
  list: () => projectApi.list(),
  create: (input) => projectApi.create(input),
  getById: (id) => projectApi.getById(id),
  update: (id, input) => projectApi.update(id, input),
  remove: (id) => projectApi.remove(id),
  addRoom: (projectId, input) => roomApi.create(projectId, input),
  updateRoom: (_projectId, roomId, input) => roomApi.update(roomId, input),
  deleteRoom: async (_projectId, roomId) => {
    await roomApi.remove(roomId);
  },
};
