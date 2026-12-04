import { useQuery } from '@tanstack/react-query';

import {
  furnitureApi,
  materialApi,
  profileApi,
  projectApi,
  subscriptionApi,
} from '@/services/api';

import { queryKeys } from './queryKeys';

/**
 * TanStack Query wrappers for future server data.
 * Screens still use Zustand for local mock state; these hooks are ready
 * when EXPO_PUBLIC_API_BASE_URL points at a real ASP.NET API.
 */
export function useProjectsQuery() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: () => projectApi.list(),
  });
}

export function useFurnitureQuery() {
  return useQuery({
    queryKey: queryKeys.furniture,
    queryFn: () => furnitureApi.list(),
  });
}

export function useMaterialsQuery() {
  return useQuery({
    queryKey: queryKeys.materials,
    queryFn: () => materialApi.list(),
  });
}

export function useSubscriptionPlansQuery() {
  return useQuery({
    queryKey: queryKeys.subscriptionPlans,
    queryFn: () => subscriptionApi.getPlans(),
  });
}

export function useCurrentSubscriptionQuery() {
  return useQuery({
    queryKey: queryKeys.subscriptionCurrent,
    queryFn: () => subscriptionApi.getCurrent(),
  });
}

export function useProfileQuery() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => profileApi.get(),
  });
}
