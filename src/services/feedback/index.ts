import { feedbackApi, type FeedbackEntry } from '@/services/api/feedbackApi';

export type { FeedbackEntry };

export const feedbackService = {
  async submit(input: { message: string; email?: string }): Promise<FeedbackEntry> {
    return feedbackApi.submit(input);
  },
};
