import { create } from 'zustand';

import { analyticsService } from '@/services/analytics';
import { plannerService } from '@/services/planner';
import type { Task } from '@/types/planner';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface PlannerState {
  tasks: Task[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  load: (projectId: string, kind?: 'renovation' | 'new_build') => Promise<void>;
  toggle: (taskId: string) => Promise<void>;
  setDueDate: (taskId: string, dueDate: string) => Promise<void>;
}

export const usePlannerStore = create<PlannerState>((set, get) => ({
  tasks: [],
  status: 'idle',
  error: null,

  load: async (projectId, kind = 'renovation') => {
    set({ status: 'loading', error: null });
    try {
      const tasks = await plannerService.seedTemplate(projectId, kind);
      set({ tasks, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  toggle: async (taskId) => {
    const current = get().tasks.find((t) => t.id === taskId);
    const task = await plannerService.toggle(taskId, !(current?.done ?? false));
    set({
      tasks: get().tasks.map((t) => (t.id === taskId ? task : t)),
    });
    if (task.done) analyticsService.track('planner_task_completed', { taskId });
  },

  setDueDate: async (taskId, dueDate) => {
    const task = await plannerService.setDueDate(taskId, dueDate);
    set({
      tasks: get().tasks.map((t) => (t.id === taskId ? task : t)),
    });
  },
}));
