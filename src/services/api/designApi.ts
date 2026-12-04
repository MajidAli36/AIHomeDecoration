import type { DesignJob, GenerateDesignInput, SavedDesign } from '@/types/design';
import { apiRequest } from './client';

export const designApi = {
  generate(roomId: string, input: Omit<GenerateDesignInput, 'roomId'>): Promise<DesignJob> {
    return apiRequest<DesignJob>({
      method: 'POST',
      url: `/api/rooms/${roomId}/designs/generate`,
      data: input,
    });
  },

  getJob(jobId: string): Promise<DesignJob> {
    return apiRequest<DesignJob>({ method: 'GET', url: `/api/ai/jobs/${jobId}` });
  },

  listSaved(): Promise<SavedDesign[]> {
    return apiRequest<SavedDesign[]>({ method: 'GET', url: '/api/designs' });
  },

  listForRoom(roomId: string): Promise<SavedDesign[]> {
    return apiRequest<SavedDesign[]>({ method: 'GET', url: `/api/rooms/${roomId}/designs` });
  },

  save(designId: string, title?: string): Promise<SavedDesign> {
    return apiRequest<SavedDesign>({
      method: 'POST',
      url: `/api/designs/${designId}/save`,
      data: title ? { title } : undefined,
    });
  },

  remove(designId: string): Promise<void> {
    return apiRequest<void>({ method: 'DELETE', url: `/api/designs/${designId}` });
  },

  regenerate(designId: string): Promise<DesignJob> {
    return apiRequest<DesignJob>({
      method: 'POST',
      url: `/api/designs/${designId}/regenerate`,
    });
  },
};
