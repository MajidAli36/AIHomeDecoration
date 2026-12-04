import { z } from 'zod';

import { hashPassword, issueSession } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) {
      return fail('Email already registered.', 'VALIDATION', 400);
    }

    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        fullName: body.fullName,
        phone: body.phone,
        passwordHash: await hashPassword(body.password),
        onboardingComplete: true,
        profileSetupComplete: false,
        creditBalance: 100,
        planId: 'free',
      },
    });

    const session = await issueSession(user.id);
    return ok(session, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid registration payload.', 'VALIDATION', 400, error.flatten().fieldErrors as Record<string, string[]>);
    }
    console.error(error);
    return fail('Could not register.', 'SERVER', 500);
  }
}
