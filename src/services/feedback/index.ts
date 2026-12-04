import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import { createId } from '@/utils/id';

export interface FeedbackEntry {
  id: string;
  message: string;
  email?: string;
  createdAt: string;
  isMock: true;
}

async function read(): Promise<FeedbackEntry[]> {
  return (await asyncStorage.getItem<FeedbackEntry[]>(STORAGE_KEYS.FEEDBACK)) ?? [];
}

export const feedbackService = {
  async list(): Promise<FeedbackEntry[]> {
    return read();
  },

  async submit(input: { message: string; email?: string }): Promise<FeedbackEntry> {
    const entry: FeedbackEntry = {
      id: createId('fb'),
      message: input.message.trim(),
      email: input.email?.trim() || undefined,
      createdAt: new Date().toISOString(),
      isMock: true,
    };
    const items = await read();
    await asyncStorage.setItem(STORAGE_KEYS.FEEDBACK, [entry, ...items]);
    return entry;
  },
};
