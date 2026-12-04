import type { Project, ProjectInput } from '@/types/project';
import { apiRequest } from './client';

export const projectApi = {
  list(): Promise<Project[]> {
    return apiRequest<Project[]>({ method: 'GET', url: '/api/projects' });
  },

  create(input: ProjectInput): Promise<Project> {
    return apiRequest<Project>({ method: 'POST', url: '/api/projects', data: input });
  },

  getById(id: string): Promise<Project> {
    return apiRequest<Project>({ method: 'GET', url: `/api/projects/${id}` });
  },

  update(id: string, input: Partial<ProjectInput>): Promise<Project> {
    return apiRequest<Project>({ method: 'PUT', url: `/api/projects/${id}`, data: input });
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>({ method: 'DELETE', url: `/api/projects/${id}` });
  },
};
