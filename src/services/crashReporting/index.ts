/**
 * Sentry-ready crash reporting stub — disabled in mock builds.
 * Wire DSN via env when enabling real reporting.
 */
export interface CrashReportingService {
  captureException: (error: unknown, context?: Record<string, unknown>) => void;
  captureMessage: (message: string) => void;
}

export const crashReporting: CrashReportingService = {
  captureException(error, context) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[crashReporting]', error, context ?? {});
    }
  },
  captureMessage(message) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn('[crashReporting]', message);
    }
  },
};
