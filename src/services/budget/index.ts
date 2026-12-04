import { budgetApi } from '@/services/api/budgetApi';
import type { BudgetSummary, Expense, ExpenseCategory } from './types';

export type * from './types';

export interface BudgetService {
  listByProject: (projectId: string) => Promise<Expense[]>;
  add: (input: {
    projectId: string;
    amount: number;
    currency?: 'PKR' | 'USD';
    category: ExpenseCategory;
    date?: string;
    paidTo?: string;
    note?: string;
    receiptUri?: string | null;
  }) => Promise<Expense>;
  summary: (
    projectId: string,
    budgetAmount: number,
    estimateTotal: number,
  ) => Promise<BudgetSummary>;
}

export const budgetService: BudgetService = {
  listByProject: (projectId) => budgetApi.listByProject(projectId),
  add: (input) => budgetApi.add(input),
  summary: (projectId, budgetAmount, estimateTotal) =>
    budgetApi.summary(projectId, budgetAmount, estimateTotal),
};
