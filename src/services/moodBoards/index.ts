import { moodBoardApi } from '@/services/api/moodBoardApi';

export const moodBoardsService = {
  list: () => moodBoardApi.list(),
  get: async (id: string) => {
    try {
      return await moodBoardApi.get(id);
    } catch {
      return null;
    }
  },
  create: (input: {
    title: string;
    projectId?: string;
    itemUris?: string[];
    colors?: string[];
  }) => moodBoardApi.create(input),
  update: (id: string, partial: Parameters<typeof moodBoardApi.update>[1]) =>
    moodBoardApi.update(id, partial),
  remove: (id: string) => moodBoardApi.remove(id),
};
