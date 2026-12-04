import type { Room, RoomInput, RoomPhoto } from '@/types/room';
import { apiRequest } from './client';

export const roomApi = {
  list(projectId: string): Promise<Room[]> {
    return apiRequest<Room[]>({ method: 'GET', url: `/api/projects/${projectId}/rooms` });
  },

  create(projectId: string, input: RoomInput): Promise<Room> {
    return apiRequest<Room>({
      method: 'POST',
      url: `/api/projects/${projectId}/rooms`,
      data: input,
    });
  },

  getById(id: string): Promise<Room> {
    return apiRequest<Room>({ method: 'GET', url: `/api/rooms/${id}` });
  },

  update(id: string, input: Partial<RoomInput> & { photos?: RoomPhoto[] }): Promise<Room> {
    return apiRequest<Room>({ method: 'PUT', url: `/api/rooms/${id}`, data: input });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>({ method: 'DELETE', url: `/api/rooms/${id}` });
  },

  uploadImages(id: string, photos: RoomPhoto[]): Promise<Room> {
    return apiRequest<Room>({
      method: 'POST',
      url: `/api/rooms/${id}/images`,
      data: { photos },
    });
  },
};
