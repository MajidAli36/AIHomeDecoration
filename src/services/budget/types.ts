export type ExpenseCategory =
  | 'Materials'
  | 'Labour'
  | 'Contractor'
  | 'Transport'
  | 'Misc';

export interface Expense {
  id: string;
  projectId: string;
  amount: number;
  currency: 'PKR' | 'USD';
  category: ExpenseCategory;
  date: string;
  paidTo?: string;
  note?: string;
  receiptUri?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSummary {
  projectId: string;
  budgetAmount: number;
  estimateTotal: number;
  actualSpent: number;
  currency: 'PKR' | 'USD';
}
