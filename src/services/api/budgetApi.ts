import type { BudgetSummary, Expense, ExpenseCategory } from '@/services/budget/types';
import { apiRequest } from './client';

export const budgetApi = {
  async listByProject(projectId: string): Promise<Expense[]> {
    return apiRequest<Expense[]>({
      method: 'GET',
      url: `/api/budget?projectId=${encodeURIComponent(projectId)}`,
    });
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
    return apiRequest<Expense>({ method: 'POST', url: '/api/budget', data: input });
  },

  async summary(
    projectId: string,
    budgetAmount: number,
    estimateTotal: number,
  ): Promise<BudgetSummary> {
    const q = new URLSearchParams({
      projectId,
      budgetAmount: String(budgetAmount),
      estimateTotal: String(estimateTotal),
    });
    return apiRequest<BudgetSummary>({
      method: 'GET',
      url: `/api/budget/summary?${q.toString()}`,
    });
  },
};
