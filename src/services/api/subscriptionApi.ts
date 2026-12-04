import type { PlanId, SubscriptionPlan, SubscriptionState } from '@/types/subscription';
import { apiRequest } from './client';
import { mapPlanFromApi, mapSubscriptionFromApi } from './mappers';

export const subscriptionApi = {
  async getPlans(): Promise<SubscriptionPlan[]> {
    const raw = await apiRequest<Array<Parameters<typeof mapPlanFromApi>[0]>>({
      method: 'GET',
      url: '/api/subscriptions/plans',
    });
    return raw.map(mapPlanFromApi);
  },

  async getCurrent(): Promise<SubscriptionState> {
    const raw = await apiRequest<Parameters<typeof mapSubscriptionFromApi>[0]>({
      method: 'GET',
      url: '/api/subscriptions/current',
    });
    return mapSubscriptionFromApi(raw);
  },

  async upgrade(planId: PlanId): Promise<SubscriptionState> {
    const raw = await apiRequest<Parameters<typeof mapSubscriptionFromApi>[0]>({
      method: 'POST',
      url: '/api/subscriptions/upgrade',
      data: { planId },
    });
    return mapSubscriptionFromApi(raw);
  },
};
