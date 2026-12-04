import { z } from 'zod';

import { fail, ok } from '@/lib/http';
import { getRedis } from '@/lib/redis';

const schema = z.object({
  phone: z.string().min(8).max(24),
});

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const phone = normalizePhone(body.phone);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const redis = getRedis();
    await redis.set(`otp:phone:${phone}`, code, 'EX', 300);

    // Wire Twilio / local_pk SMS provider here. Until then, log for ops.
    console.info(`[otp] code for ${phone}: ${code}`);

    return ok({
      phone,
      expiresInSec: 300,
      // Only returned when explicitly enabled for local QA — never in production.
      ...(process.env.OTP_RETURN_CODE === 'true' ? { debugCode: code } : {}),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid phone number.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not send OTP.', 'SERVER', 500);
  }
}
