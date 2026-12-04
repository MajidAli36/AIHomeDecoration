import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import type { MoodBoard } from '@/types/planner';
import { createId } from '@/utils/id';

async function read(): Promise<MoodBoard[]> {
  return (await asyncStorage.getItem<MoodBoard[]>(STORAGE_KEYS.MOOD_BOARDS)) ?? [];
}

async function write(items: MoodBoard[]): Promise<void> {
  await asyncStorage.setItem(STORAGE_KEYS.MOOD_BOARDS, items);
}

export const moodBoardsMock = {
  async list(): Promise<MoodBoard[]> {
    return read();
  },

  async get(id: string): Promise<MoodBoard | null> {
    return (await read()).find((b) => b.id === id) ?? null;
  },

  async create(input: {
    title: string;
    projectId?: string;
    itemUris?: string[];
    colors?: string[];
  }): Promise<MoodBoard> {
    const stamp = new Date().toISOString();
    const board: MoodBoard = {
      id: createId('mood'),
      title: input.title.trim() || 'Mood board',
      projectId: input.projectId,
      itemUris: input.itemUris ?? [],
      colors: input.colors ?? ['#F7F3EE', '#2F5D50', '#C4A574'],
      createdAt: stamp,
      updatedAt: stamp,
    };
    await write([board, ...(await read())]);
    return board;
  },

  async update(id: string, partial: Partial<MoodBoard>): Promise<MoodBoard> {
    const all = await read();
    const next = all.map((b) =>
      b.id === id ? { ...b, ...partial, updatedAt: new Date().toISOString() } : b,
    );
    await write(next);
    return next.find((b) => b.id === id)!;
  },

  async remove(id: string): Promise<void> {
    await write((await read()).filter((b) => b.id !== id));
  },
};
