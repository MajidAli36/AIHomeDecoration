import { create } from 'zustand';

import { analyticsService } from '@/services/analytics';
import { moodBoardsService } from '@/services/moodBoards';
import type { MoodBoard } from '@/types/planner';
import { getUserFacingErrorMessage } from '@/utils/errors';

interface MoodBoardState {
  boards: MoodBoard[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: () => Promise<void>;
  create: (input: {
    title: string;
    projectId?: string;
    itemUris?: string[];
    colors?: string[];
  }) => Promise<MoodBoard>;
  remove: (id: string) => Promise<void>;
}

export const useMoodBoardStore = create<MoodBoardState>((set, get) => ({
  boards: [],
  status: 'idle',
  error: null,

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const boards = await moodBoardsService.list();
      set({ boards, status: 'ready' });
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  create: async (input) => {
    const board = await moodBoardsService.create(input);
    set({ boards: [board, ...get().boards] });
    analyticsService.track('mood_board_created', { boardId: board.id });
    return board;
  },

  remove: async (id) => {
    await moodBoardsService.remove(id);
    set({ boards: get().boards.filter((b) => b.id !== id) });
  },
}));
