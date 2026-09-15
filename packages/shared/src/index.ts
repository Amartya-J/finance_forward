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

export interface Budget {
  id: string;
  name: string;
  spent: number;
  limit: number;
  color: string;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  minimumPayment: number;
  interestRate: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  saved: number;
  target: number;
  targetDate: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  recurring: boolean;
}

export interface LearningItem {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
}

export const DEMO_MEMBER = {
  firstName: 'Maya',
  lastName: 'Johnson',
  email: 'maya@example.com',
  role: 'member' as const,
  balance: 4280.5,
  monthlyIncome: 5200,
  monthlySpent: 2864.2,
};

export const DEMO_BUDGETS: Budget[] = [
  { id: 'housing', name: 'Housing', spent: 1250, limit: 1400, color: '#4f46e5' },
  { id: 'food', name: 'Food & groceries', spent: 384, limit: 550, color: '#0f766e' },
  { id: 'transport', name: 'Transportation', spent: 210, limit: 300, color: '#d97706' },
  { id: 'fun', name: 'Fun & lifestyle', spent: 168, limit: 250, color: '#db2777' },
];

export const DEMO_DEBTS: Debt[] = [
  { id: 'student', name: 'Student loan', balance: 12400, minimumPayment: 185, interestRate: 4.9 },
  { id: 'card', name: 'Everyday card', balance: 870, minimumPayment: 45, interestRate: 19.99 },
];

export const DEMO_GOALS: SavingsGoal[] = [
  { id: 'emergency', name: 'Emergency fund', saved: 2850, target: 5000, targetDate: 'Dec 2026' },
  { id: 'trip', name: 'Family trip', saved: 740, target: 1600, targetDate: 'Jun 2026' },
];

export const DEMO_BILLS: Bill[] = [
  { id: 'rent', name: 'Rent', amount: 1250, dueDate: 'Sep 1', recurring: true },
  { id: 'phone', name: 'Mobile phone', amount: 68, dueDate: 'Sep 18', recurring: true },
  { id: 'electric', name: 'Electricity', amount: 94.2, dueDate: 'Sep 22', recurring: true },
];

export const DEMO_LEARNING: LearningItem[] = [
  { id: '1', title: 'Build your first spending plan', description: 'A simple, flexible way to give every dollar a job.', duration: '8 min', category: 'Foundations' },
  { id: '2', title: 'Credit scores, without the jargon', description: 'Understand what moves your score and what does not.', duration: '6 min', category: 'Credit' },
  { id: '3', title: 'Your emergency fund roadmap', description: 'Choose a goal that feels realistic and keep momentum.', duration: '10 min', category: 'Saving' },
];
