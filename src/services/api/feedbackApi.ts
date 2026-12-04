import { apiRequest } from './client';

export type FeedbackEntry = {
  id: string;
  message: string;
  email?: string;
  createdAt: string;
};

export const feedbackApi = {
  async submit(input: { message: string; email?: string }): Promise<FeedbackEntry> {
    return apiRequest<FeedbackEntry>({ method: 'POST', url: '/api/feedback', data: input });
  },
};
