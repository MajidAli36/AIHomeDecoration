import type { Task } from '@/types/planner';
import { apiRequest } from './client';

export type LocalReminder = {
  id: string;
  taskId: string;
  dueDate: string;
  title: string;
  createdAt: string;
};

export const plannerApi = {
  async listByProject(projectId: string): Promise<Task[]> {
    return apiRequest<Task[]>({
      method: 'GET',
      url: `/api/planner?projectId=${encodeURIComponent(projectId)}`,
    });
  },

  async seedTemplate(
    projectId: string,
    kind: 'renovation' | 'new_build',
  ): Promise<Task[]> {
    return apiRequest<Task[]>({
      method: 'POST',
      url: '/api/planner/seed',
      data: { projectId, kind },
    });
  },

  async toggle(taskId: string, done: boolean): Promise<Task> {
    return apiRequest<Task>({
      method: 'PATCH',
      url: `/api/planner/${taskId}`,
      data: { done },
    });
  },

  async setDueDate(taskId: string, dueDate: string): Promise<Task> {
    return apiRequest<Task>({
      method: 'PATCH',
      url: `/api/planner/${taskId}`,
      data: { dueDate },
    });
  },

  async listReminders(): Promise<LocalReminder[]> {
    return [];
  },
};
