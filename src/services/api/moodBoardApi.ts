import type { MoodBoard } from '@/types/planner';
import { apiRequest } from './client';

export const moodBoardApi = {
  async list(): Promise<MoodBoard[]> {
    return apiRequest<MoodBoard[]>({ method: 'GET', url: '/api/mood-boards' });
  },

  async get(id: string): Promise<MoodBoard> {
    return apiRequest<MoodBoard>({ method: 'GET', url: `/api/mood-boards/${id}` });
  },

  async create(input: {
    title: string;
    projectId?: string;
    itemUris?: string[];
    colors?: string[];
  }): Promise<MoodBoard> {
    return apiRequest<MoodBoard>({ method: 'POST', url: '/api/mood-boards', data: input });
  },

  async update(id: string, partial: Partial<MoodBoard>): Promise<MoodBoard> {
    return apiRequest<MoodBoard>({
      method: 'PUT',
      url: `/api/mood-boards/${id}`,
      data: partial,
    });
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>({ method: 'DELETE', url: `/api/mood-boards/${id}` });
  },
};
