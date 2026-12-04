import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  CancelTokenSource,
  InternalAxiosRequestConfig,
} from 'axios';

import { DEFAULT_REQUEST_TIMEOUT_MS } from '@/constants/app';
import { SECURE_STORAGE_KEYS } from '@/constants/storageKeys';
import { secureStorage } from '@/services/storage';
import {
  AppError,
  createAppError,
  normalizeUnknownError,
} from '@/utils/errors';
import { getApiBaseUrl } from '@/utils/env';

import type { ApiErrorResponse } from './types';

let accessTokenMemory: string | null = null;

export function setAccessToken(token: string | null): void {
  accessTokenMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export async function hydrateAccessToken(): Promise<string | null> {
  const token = await secureStorage.getItem(SECURE_STORAGE_KEYS.ACCESS_TOKEN);
  accessTokenMemory = token;
  return token;
}

function mapAxiosError(error: AxiosError<ApiErrorResponse>): AppError {
  if (axios.isCancel(error)) {
    return createAppError('CANCELLED', 'Request was cancelled.');
  }

  if (error.code === 'ECONNABORTED') {
    return createAppError('TIMEOUT', 'The request timed out. Please try again.');
  }

  if (!error.response) {
    return createAppError(
      'NETWORK',
      'Unable to reach the API. Check EXPO_PUBLIC_API_BASE_URL and that the backend is running.',
    );
  }

  const status = error.response.status;
  const apiMessage = error.response.data?.message;

  if (status === 401) {
    return createAppError('UNAUTHORIZED', apiMessage ?? 'Session expired. Please sign in again.', {
      status,
      details: error.response.data,
    });
  }

  if (status === 403) {
    return createAppError('FORBIDDEN', apiMessage ?? 'You do not have permission for this action.', {
      status,
      details: error.response.data,
    });
  }

  if (status === 404) {
    return createAppError('NOT_FOUND', apiMessage ?? 'The requested resource was not found.', {
      status,
      details: error.response.data,
    });
  }

  if (status >= 400 && status < 500) {
    return createAppError('VALIDATION', apiMessage ?? 'Please check your input and try again.', {
      status,
      details: error.response.data,
    });
  }

  return createAppError('SERVER', apiMessage ?? 'Something went wrong on the server.', {
    status,
    details: error.response.data,
  });
}

function createAxiosInstance(): AxiosInstance {
  const baseURL = getApiBaseUrl() ?? undefined;

  const instance = axios.create({
    baseURL,
    timeout: DEFAULT_REQUEST_TIMEOUT_MS,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    const token = accessTokenMemory ?? (await hydrateAccessToken());
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiErrorResponse>) => {
      throw mapAxiosError(error);
    },
  );

  return instance;
}

export const apiClient = createAxiosInstance();

export function createCancelToken(): CancelTokenSource {
  return axios.CancelToken.source();
}

export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  if (!getApiBaseUrl()) {
    throw createAppError(
      'NETWORK',
      'EXPO_PUBLIC_API_BASE_URL is not set. Configure .env to point at the backend.',
    );
  }

  try {
    const response = await apiClient.request<T>(config);
    return response.data;
  } catch (error) {
    throw normalizeUnknownError(error);
  }
}

export type UploadProgressHandler = (progress: {
  loaded: number;
  total?: number;
  percent: number;
}) => void;

/**
 * Multipart/binary upload helper with progress callbacks for future ASP.NET endpoints.
 */
export async function apiUpload<T>(
  config: AxiosRequestConfig,
  onProgress?: UploadProgressHandler,
): Promise<T> {
  return apiRequest<T>({
    ...config,
    onUploadProgress: (event) => {
      if (!onProgress) return;
      const total = event.total ?? undefined;
      const loaded = event.loaded;
      const percent = total && total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
      onProgress({ loaded, total, percent });
    },
  });
}
