export type AppErrorCode =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'SERVER'
  | 'UNKNOWN'
  | 'CANCELLED';

export interface AppError {
  code: AppErrorCode;
  message: string;
  status?: number;
  details?: unknown;
  isMock?: boolean;
}

export function createAppError(
  code: AppErrorCode,
  message: string,
  options?: Partial<Omit<AppError, 'code' | 'message'>>,
): AppError {
  return {
    code,
    message,
    ...options,
  };
}

export function normalizeUnknownError(error: unknown): AppError {
  if (isAppError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return createAppError('UNKNOWN', error.message || 'An unexpected error occurred.');
  }

  return createAppError('UNKNOWN', 'An unexpected error occurred.');
}

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value &&
    typeof (value as AppError).code === 'string' &&
    typeof (value as AppError).message === 'string'
  );
}

export function getUserFacingErrorMessage(error: unknown): string {
  const normalized = normalizeUnknownError(error);
  return normalized.message;
}
