import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type { ProjectPhase, Task } from '@/types/planner';
import { createId } from '@/utils/id';

const RENOVATION_TEMPLATE: Array<{ phase: ProjectPhase; title: string }> = [
  { phase: 'Demolition', title: 'Protect floors and remove loose fixtures' },
  { phase: 'Demolition', title: 'Hack tiles / old paint where needed' },
  { phase: 'Grey structure', title: 'Confirm plumbing & electrical rough-in' },
  { phase: 'Finishing', title: 'Flooring and wall finishes' },
  { phase: 'Finishing', title: 'Paint and fixtures' },
  { phase: 'Furnishing', title: 'Place furniture and accessories' },
];

const NEW_BUILD_TEMPLATE: Array<{ phase: ProjectPhase; title: string }> = [
  { phase: 'Grey structure', title: 'Foundations and slab complete' },
  { phase: 'Grey structure', title: 'Brickwork and lintels' },
  { phase: 'Finishing', title: 'Plaster and waterproofing' },
  { phase: 'Finishing', title: 'Tiles, paint, carpentry' },
  { phase: 'Furnishing', title: 'Final clean and furnish' },
];

export interface LocalReminder {
  id: string;
  taskId: string;
  dueDate: string;
  title: string;
  createdAt: string;
}

async function readTasks(): Promise<Task[]> {
  return (await asyncStorage.getItem<Task[]>(STORAGE_KEYS.PLANNER_TASKS)) ?? [];
}

async function writeTasks(tasks: Task[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.PLANNER_TASKS, tasks);
}

async function readReminders(): Promise<LocalReminder[]> {
  return (await asyncStorage.getItem<LocalReminder[]>(STORAGE_KEYS.LOCAL_REMINDERS)) ?? [];
}

async function writeReminders(items: LocalReminder[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.LOCAL_REMINDERS, items);
}

export const plannerMock = {
  async listByProject(projectId: string): Promise<Task[]> {
    return (await readTasks()).filter((t) => t.projectId === projectId);
  },

  async seedTemplate(
    projectId: string,
    kind: 'renovation' | 'new_build',
  ): Promise<Task[]> {
    const existing = await this.listByProject(projectId);
    if (existing.length) return existing;
    const stamp = new Date().toISOString();
    const template = kind === 'new_build' ? NEW_BUILD_TEMPLATE : RENOVATION_TEMPLATE;
    const tasks: Task[] = template.map((row) => ({
      id: createId('task'),
      projectId,
      phase: row.phase,
      title: row.title,
      done: false,
      createdAt: stamp,
      updatedAt: stamp,
    }));
    const all = await readTasks();
    await writeTasks([...tasks, ...all]);
    return tasks;
  },

  async toggle(taskId: string): Promise<Task> {
    const all = await readTasks();
    const next = all.map((t) =>
      t.id === taskId
        ? { ...t, done: !t.done, updatedAt: new Date().toISOString() }
        : t,
    );
    await writeTasks(next);
    return next.find((t) => t.id === taskId)!;
  },

  async setDueDate(taskId: string, dueDate: string): Promise<Task> {
    const all = await readTasks();
    const next = all.map((t) =>
      t.id === taskId ? { ...t, dueDate, updatedAt: new Date().toISOString() } : t,
    );
    await writeTasks(next);
    const task = next.find((t) => t.id === taskId)!;
    const reminders = await readReminders();
    await writeReminders([
      {
        id: createId('rem'),
        taskId,
        dueDate,
        title: task.title,
        createdAt: new Date().toISOString(),
      },
      ...reminders.filter((r) => r.taskId !== taskId),
    ]);
    return task;
  },

  async listReminders(): Promise<LocalReminder[]> {
    return readReminders();
  },
};
