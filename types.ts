export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export enum Category {
  FOOD = 'Food',
  TRAVEL = 'Travel',
  SHOPPING = 'Shopping',
  RENT = 'Rent',
  MEDICAL = 'Medical',
  SALARY = 'Salary',
  INVESTMENT = 'Investment',
  FREELANCE = 'Freelance',
  OTHER = 'Other',
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category | string;
  date: string;
  note?: string;
  user_id?: string; // Added to match DB schema requirements for RLS
}

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface ChartData {
  name: string;
  value: number;
  color?: string;
}