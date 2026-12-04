import { apiRequest } from './client';

export type GuideArticle = {
  id: string;
  title: string;
  summary: string;
  body: string;
  placeholder: boolean;
};

export const guideApi = {
  async list(): Promise<GuideArticle[]> {
    return apiRequest<GuideArticle[]>({ method: 'GET', url: '/api/guides' });
  },

  async getById(id: string): Promise<GuideArticle> {
    return apiRequest<GuideArticle>({ method: 'GET', url: `/api/guides/${id}` });
  },
};
