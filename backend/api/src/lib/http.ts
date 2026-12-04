import { NextResponse } from 'next/server';

/** Mobile client uses response body as T directly (see apiRequest). */
export function ok<T>(
  data: T,
  init?: { status?: number; message?: string; headers?: HeadersInit },
) {
  const headers = init?.headers;
  if (init?.message) {
    return NextResponse.json(
      { ...((data as object) ?? {}), message: init.message },
      { status: init.status ?? 200, headers },
    );
  }
  return NextResponse.json(data, { status: init?.status ?? 200, headers });
}

export function fail(
  message: string,
  code: 'VALIDATION' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'SERVER' = 'SERVER',
  status = 500,
  errors?: Record<string, string[]>,
) {
  return NextResponse.json({ message, code, errors }, { status });
}
