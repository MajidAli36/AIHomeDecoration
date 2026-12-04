/**
 * Frontend API contract types for future ASP.NET Core integration.
 * These interfaces are intentional stubs — no backend exists in this phase.
 */

export interface ApiSuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt?: string;
}

export interface RequestAuthHeaders {
  Authorization?: string;
}
