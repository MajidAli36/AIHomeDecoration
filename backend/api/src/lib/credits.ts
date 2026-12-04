import { prisma } from '@/lib/prisma';

export class InsufficientCreditsError extends Error {
  constructor(message = 'Not enough credits.') {
    super(message);
    this.name = 'InsufficientCreditsError';
  }
}

/**
 * Atomically decrement credits + write ledger (race-safe).
 * Uses updateMany with balance guard so concurrent spends cannot go negative.
 */
export async function spendCredits(input: {
  userId: string;
  amount: number;
  reason: string;
  refId?: string;
}) {
  if (input.amount <= 0) {
    throw new Error('Credit spend amount must be positive.');
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: { id: input.userId, creditBalance: { gte: input.amount } },
      data: { creditBalance: { decrement: input.amount } },
    });
    if (updated.count !== 1) {
      throw new InsufficientCreditsError();
    }

    await tx.creditTransaction.create({
      data: {
        userId: input.userId,
        delta: -input.amount,
        reason: input.reason,
        refId: input.refId,
      },
    });

    const user = await tx.user.findUniqueOrThrow({
      where: { id: input.userId },
      select: { creditBalance: true, planId: true },
    });
    return user;
  });
}

/** Create AI job + spend credits in one transaction. */
export async function createDesignJobWithCredits(input: {
  userId: string;
  roomId: string | null;
  creditCost: number;
  inputJson: unknown;
  reason?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: { id: input.userId, creditBalance: { gte: input.creditCost } },
      data: { creditBalance: { decrement: input.creditCost } },
    });
    if (updated.count !== 1) {
      throw new InsufficientCreditsError();
    }

    const job = await tx.aiJob.create({
      data: {
        userId: input.userId,
        roomId: input.roomId,
        status: 'queued',
        creditCost: input.creditCost,
        inputJson: input.inputJson as object,
      },
      select: {
        id: true,
        status: true,
        roomId: true,
        creditCost: true,
        createdAt: true,
      },
    });

    await tx.creditTransaction.create({
      data: {
        userId: input.userId,
        delta: -input.creditCost,
        reason: input.reason ?? 'ai_generate',
        refId: job.id,
      },
    });

    return job;
  });
}
