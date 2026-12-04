import { STORAGE_KEYS } from '@/constants/storageKeys';
import { asyncStorage } from '@/services/storage';
import { createId } from '@/utils/id';

import type { BudgetSummary, Expense, ExpenseCategory } from './types';

const KEY = STORAGE_KEYS.EXPENSES;

export const budgetMock = {
  async listByProject(projectId: string): Promise<Expense[]> {
    const all = (await asyncStorage.getItem<Expense[]>(KEY)) ?? [];
    return all.filter((e) => e.projectId === projectId);
  },

  async add(input: {
    projectId: string;
    amount: number;
    currency?: 'PKR' | 'USD';
    category: ExpenseCategory;
    date?: string;
    paidTo?: string;
    note?: string;
    receiptUri?: string | null;
  }): Promise<Expense> {
    const stamp = new Date().toISOString();
    const expense: Expense = {
      id: createId('exp'),
      projectId: input.projectId,
      amount: input.amount,
      currency: input.currency ?? 'PKR',
      category: input.category,
      date: input.date ?? stamp.slice(0, 10),
      paidTo: input.paidTo,
      note: input.note,
      receiptUri: input.receiptUri ?? null,
      createdAt: stamp,
      updatedAt: stamp,
    };
    const all = (await asyncStorage.getItem<Expense[]>(KEY)) ?? [];
    await asyncStorage.setItem(KEY, [expense, ...all]);
    return expense;
  },

  async summary(
    projectId: string,
    budgetAmount: number,
    estimateTotal: number,
  ): Promise<BudgetSummary> {
    const expenses = await this.listByProject(projectId);
    const actualSpent = expenses.reduce((s, e) => s + e.amount, 0);
    return {
      projectId,
      budgetAmount,
      estimateTotal,
      actualSpent,
      currency: 'PKR',
    };
  },
};
