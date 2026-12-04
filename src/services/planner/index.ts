import { plannerApi, type LocalReminder } from '@/services/api/plannerApi';
import type { Task } from '@/types/planner';

export type { LocalReminder };

export const plannerService = {
  listByProject: (projectId: string) => plannerApi.listByProject(projectId),
  seedTemplate: (projectId: string, kind: 'renovation' | 'new_build') =>
    plannerApi.seedTemplate(projectId, kind),
  toggle: (taskId: string, done: boolean) => plannerApi.toggle(taskId, done),
  setDueDate: (taskId: string, dueDate: string) => plannerApi.setDueDate(taskId, dueDate),
  listReminders: (): Promise<LocalReminder[]> => plannerApi.listReminders(),
};

export type { Task };
