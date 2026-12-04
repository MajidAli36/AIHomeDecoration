import { z } from 'zod';

import { hashPassword, issueSession } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { getRedis } from '@/lib/redis';

const schema = z.object({
  phone: z.string().min(8).max(24),
  otp: z.string().length(6),
});

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const phone = normalizePhone(body.phone);
    const redis = getRedis();
    const key = `otp:phone:${phone}`;
    const expected = await redis.get(key);
    if (!expected || expected !== body.otp) {
      return fail('Invalid or expired code.', 'UNAUTHORIZED', 401);
    }
    await redis.del(key);

    const email = `phone_${phone.replace(/\D/g, '')}@aihomedecoration.local`;
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          fullName: 'Phone user',
          phone,
          passwordHash: await hashPassword(`otp-${phone}-${Date.now()}`),
          onboardingComplete: true,
          profileSetupComplete: false,
          creditBalance: 20,
          planId: 'free',
        },
      });
    } else if (!user.phone) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { phone },
      });
    }

    const session = await issueSession(user.id);
    return ok({
      ...session,
      user: { ...session.user, provider: 'phone', phone },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid OTP payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not verify OTP.', 'SERVER', 500);
  }
}
