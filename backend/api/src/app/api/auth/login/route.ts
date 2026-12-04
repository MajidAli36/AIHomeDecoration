import { z } from 'zod';

import { issueSession, verifyPassword } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return fail('Invalid email or password.', 'UNAUTHORIZED', 401);
    }
    return ok(await issueSession(user.id));
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid login payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not login.', 'SERVER', 500);
  }
}
