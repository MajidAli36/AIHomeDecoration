import { z } from 'zod';

import { rotateRefreshToken } from '@/lib/auth';
import { fail, ok } from '@/lib/http';

const schema = z.object({
  refreshToken: z.string().min(10).optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => ({}));
    const body = schema.parse(json);
    const headerToken = req.headers.get('x-refresh-token') ?? undefined;
    const refreshToken = body.refreshToken ?? headerToken;
    if (!refreshToken) {
      return fail('Refresh token required.', 'UNAUTHORIZED', 401);
    }
    const session = await rotateRefreshToken(refreshToken);
    if (!session) {
      return fail('Session expired. Please sign in again.', 'UNAUTHORIZED', 401);
    }
    return ok(session);
  } catch (error) {
    console.error(error);
    return fail('Could not refresh session.', 'SERVER', 500);
  }
}
