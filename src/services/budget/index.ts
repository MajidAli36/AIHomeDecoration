import { budgetMock } from './mock';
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

export const budgetService: BudgetService = budgetMock;
