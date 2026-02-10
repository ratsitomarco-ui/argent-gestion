
export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
}

export interface Member {
  id: string;
  lastName: string;
  firstName: string;
  payments: boolean[]; // Array of 12 booleans
  createdAt: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  date: number;
}

export interface AppSettings {
  monthlyFee: number;
  currency: string;
}

export interface FinancialStats {
  totalContributions: number;
  totalExpenses: number;
  currentBalance: number;
}
