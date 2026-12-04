export type AnalyticsEvent =
  | 'project_created'
  | 'estimate_created'
  | 'pdf_shared'
  | 'ai_generated'
  | 'quote_requested'
  | 'credits_purchased'
  | 'plan_upgraded'
  | 'guest_continued'
  | 'referral_applied'
  | 'feedback_submitted'
  | 'account_deleted'
  | 'mood_board_created'
  | 'planner_task_completed';

export interface AnalyticsService {
  track: (event: AnalyticsEvent, props?: Record<string, string | number | boolean>) => void;
}

/** Console/no-op analytics — swap for Segment/PostHog later. */
export const analyticsService: AnalyticsService = {
  track(event, props) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.info('[analytics]', event, props ?? {});
    }
  },
};
