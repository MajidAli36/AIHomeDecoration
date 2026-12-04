import type { CreditOperation } from '@/types/subscription';

/** Weighted credit costs for different AI / scan operations. */
export const CREDIT_COSTS: Record<CreditOperation, number> = {
  ai_generate: 10,
  ai_regenerate: 8,
  hires_export: 5,
  scan_simulate: 2,
  credit_pack: 0,
  referral_bonus: 0,
};

export function getCreditCost(operation: CreditOperation): number {
  return CREDIT_COSTS[operation];
}

export const REFERRAL_BONUS_CREDITS = 25;
