export const APP_NAME = 'Finance Forward' as const;

export const CURRENCY = 'USD' as const;

export const ACCOUNT_TYPES = ['checking', 'savings', 'credit_card', 'investment', 'cash'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const TRANSACTION_TYPES = ['income', 'expense', 'transfer'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_CATEGORIES = [
  'housing', 'food', 'transportation', 'health', 'shopping', 'entertainment',
  'bills', 'income', 'transfer', 'other',
] as const;
export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  institution?: string | null;
  currentBalance: number;
  currency: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description?: string | null;
  occurredOn: string;
}
