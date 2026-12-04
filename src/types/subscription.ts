export type PlanId = 'free' | 'starter' | 'pro';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  pricePkr: number;
  interval: 'month';
  aiCredits: number;
  maxProjects: number;
  features: string[];
  highlighted?: boolean;
}

export type CreditOperation =
  | 'ai_generate'
  | 'ai_regenerate'
  | 'hires_export'
  | 'scan_simulate'
  | 'credit_pack'
  | 'referral_bonus';

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  pricePkr: number;
}

export type PaymentMethod = 'jazzcash' | 'easypaisa' | 'card';

export interface CreditLedgerEntry {
  id: string;
  operation: CreditOperation;
  label: string;
  delta: number;
  balanceAfter: number;
  createdAt: string;
}

export interface SubscriptionTransaction {
  id: string;
  planId?: PlanId;
  packId?: string;
  planName: string;
  amountPkr: number;
  method?: PaymentMethod;
  status: 'intent' | 'paid' | 'cancelled';
  note: string;
  createdAt: string;
}

export interface SubscriptionState {
  planId: PlanId;
  status: 'active' | 'none';
  renewsAt: string | null;
  creditBalance: number;
  lowCreditThreshold: number;
  referralCode: string;
  referralCreditsEarned: number;
}

export interface ReferralState {
  code: string;
  shares: number;
  successfulInvites: number;
  creditsEarned: number;
  lastAppliedCode: string | null;
}
