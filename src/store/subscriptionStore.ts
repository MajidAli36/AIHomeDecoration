import { create } from 'zustand';

import { getCreditCost } from '@/constants/credits';
import { analyticsService } from '@/services/analytics';
import { subscriptionApi } from '@/services/api/subscriptionApi';
import type {
  CreditLedgerEntry,
  CreditOperation,
  CreditPack,
  PaymentMethod,
  PlanId,
  ReferralState,
  SubscriptionPlan,
  SubscriptionState,
  SubscriptionTransaction,
} from '@/types/subscription';
import { createAppError, getUserFacingErrorMessage } from '@/utils/errors';

async function syncDesignCreditBalance(balance: number) {
  const { useDesignStore } = await import('@/store/designStore');
  useDesignStore.setState({ creditBalance: balance });
}

interface SubscriptionStoreState {
  plans: SubscriptionPlan[];
  packs: CreditPack[];
  current: SubscriptionState | null;
  ledger: CreditLedgerEntry[];
  transactions: SubscriptionTransaction[];
  referral: ReferralState | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  hydrate: () => Promise<void>;
  previewCost: (operation: CreditOperation) => Promise<{
    cost: number;
    balance: number;
    remaining: number;
    lowCredit: boolean;
  }>;
  consume: (operation: CreditOperation, label: string) => Promise<void>;
  selectPlan: (planId: PlanId) => Promise<SubscriptionState>;
  upgradePlan: (planId: PlanId) => Promise<SubscriptionTransaction>;
  checkoutPlan: (planId: PlanId, method: PaymentMethod) => Promise<SubscriptionTransaction>;
  purchasePack: (packId: string, method: PaymentMethod) => Promise<SubscriptionTransaction>;
  shareReferral: () => Promise<ReferralState>;
  applyReferral: (code: string) => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionStoreState>((set, get) => ({
  plans: [],
  packs: [],
  current: null,
  ledger: [],
  transactions: [],
  referral: null,
  status: 'idle',
  error: null,

  hydrate: async () => {
    set({ status: 'loading', error: null });
    try {
      const [plans, current] = await Promise.all([
        subscriptionApi.getPlans(),
        subscriptionApi.getCurrent(),
      ]);
      set({
        plans,
        current,
        packs: [],
        ledger: [],
        transactions: [],
        referral: {
          code: current.referralCode || '',
          shares: 0,
          successfulInvites: 0,
          creditsEarned: current.referralCreditsEarned,
          lastAppliedCode: null,
        },
        status: 'ready',
      });
      await syncDesignCreditBalance(current.creditBalance);
    } catch (error) {
      set({ status: 'error', error: getUserFacingErrorMessage(error) });
    }
  },

  previewCost: async (operation) => {
    const current = get().current ?? (await subscriptionApi.getCurrent());
    const cost = getCreditCost(operation);
    return {
      cost,
      balance: current.creditBalance,
      remaining: current.creditBalance - cost,
      lowCredit: current.creditBalance - cost < current.lowCreditThreshold,
    };
  },

  consume: async (_operation, _label) => {
    // Server deducts credits on AI generate/regenerate. Refresh balance.
    const current = await subscriptionApi.getCurrent();
    set({ current });
    await syncDesignCreditBalance(current.creditBalance);
  },

  selectPlan: async (planId) => {
    const state = await subscriptionApi.upgrade(planId);
    set({ current: state });
    await syncDesignCreditBalance(state.creditBalance);
    analyticsService.track('plan_upgraded', { planId });
    return state;
  },

  upgradePlan: async (planId) => {
    const state = await get().selectPlan(planId);
    const plan = get().plans.find((p) => p.id === planId);
    const tx: SubscriptionTransaction = {
      id: `tx_${Date.now()}`,
      planId,
      planName: plan?.name ?? planId,
      amountPkr: plan?.pricePkr ?? 0,
      status: 'paid',
      note: 'Plan upgraded via API',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ transactions: [tx, ...s.transactions], current: state }));
    return tx;
  },

  checkoutPlan: async (planId, method) => {
    const state = await subscriptionApi.upgrade(planId);
    const plan = get().plans.find((p) => p.id === planId);
    const tx: SubscriptionTransaction = {
      id: `tx_${Date.now()}`,
      planId,
      planName: plan?.name ?? planId,
      amountPkr: plan?.pricePkr ?? 0,
      method,
      status: 'paid',
      note: `Upgraded via ${method}`,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ current: state, transactions: [tx, ...s.transactions] }));
    await syncDesignCreditBalance(state.creditBalance);
    return tx;
  },

  purchasePack: async () => {
    throw createAppError(
      'VALIDATION',
      'Credit packs are not available on the API yet. Upgrade a plan instead.',
    );
  },

  shareReferral: async () => {
    const referral = get().referral ?? {
      code: get().current?.referralCode ?? '',
      shares: 0,
      successfulInvites: 0,
      creditsEarned: 0,
      lastAppliedCode: null,
    };
    const next = { ...referral, shares: referral.shares + 1 };
    set({ referral: next });
    return next;
  },

  applyReferral: async () => {
    throw createAppError('VALIDATION', 'Referral apply is not available on the API yet.');
  },
}));
