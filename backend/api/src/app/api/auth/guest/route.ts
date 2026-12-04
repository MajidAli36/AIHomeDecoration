import { hashPassword, issueSession } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const stamp = Date.now();
    const email = `guest_${stamp}@aihomedecoration.local`;
    const passwordHash = await hashPassword(`guest-${stamp}`);
    const user = await prisma.user.create({
      data: {
        email,
        fullName: 'Guest',
        passwordHash,
        onboardingComplete: true,
        profileSetupComplete: false,
        creditBalance: 5,
        planId: 'free',
      },
    });
    const session = await issueSession(user.id);
    return ok(
      {
        ...session,
        user: { ...session.user, isGuest: true, provider: 'guest' },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return fail('Could not create guest session.', 'SERVER', 500);
  }
}
