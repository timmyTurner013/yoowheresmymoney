export type EntryType = "income" | "expense";

export interface Entry {
  id: string;
  userId: string;
  type: EntryType;
  amount: number;
  description: string;
  category: string;
  note?: string;
  entryDate: string; // ISO
  createdAt: string;
}

export interface RecurringEntry {
  id: string;
  userId: string;
  type: EntryType;
  amount: number;
  description: string;
  category: string;
  dayOfMonth: number;
  isActive: boolean;
  createdAt: string;
}

export interface MonthlySummary {
  id: string;
  userId: string;
  year: number;
  month: number; // 0-indexed
  startingAmount: number;
  totalIncome: number;
  totalExpense: number;
  closingAmount: number;
  carriedToGlobal: number;
  createdAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  currency: string;
  monthStartDay: number;
  monthlyStartingAmount: number;
  monthlyBudgetLimit: number | null;
  darkMode: boolean;
  globalBalance: number;
  createdAt: string;
}

export interface Category {
  id: string;
  userId?: string;
  name: string;
  emoji: string;
  color: string; // rgba string
  isDefault: boolean;
}

export interface PendingOTP {
  userId: string;
  code: string;
  purpose: "email-change" | "password-change";
  newValue: string;
  expiresAt: string;
}
