import { z } from 'zod';

import { revokeRefreshToken } from '@/lib/auth';
import { fail, ok } from '@/lib/http';

const schema = z.object({
  refreshToken: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => ({}));
    const body = schema.parse(json);
    if (body.refreshToken) {
      await revokeRefreshToken(body.refreshToken);
    }
    return ok({ success: true });
  } catch (error) {
    console.error(error);
    return fail('Could not logout.', 'SERVER', 500);
  }
}
