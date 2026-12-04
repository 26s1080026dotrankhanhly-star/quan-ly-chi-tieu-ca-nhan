export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'cash' | 'bank' | 'ewallet' | 'savings';

export type AccountType = 'cash' | 'bank' | 'ewallet' | 'savings';

export type TimeRangeFilter = 'day' | 'week' | 'month' | 'year' | 'all';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isDefault?: boolean;
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  institution?: string;
  note?: string;
  color: string;
}

export interface AccountTransfer {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  accountId: string;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  note: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  isSample?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string; // 'OVERALL' hoặc category.id
  month: string; // YYYY-MM
  amount: number;
  isSample?: boolean;
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  accountId: string;
  note: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  category: 'Mua xe' | 'Mua nhà' | 'Du lịch' | 'Quỹ dự phòng' | 'Học tập' | 'Mục tiêu cá nhân';
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  note: string;
  contributions: SavingsContribution[];
  isSample?: boolean;
}

export interface NotificationSettings {
  budgetAlert80: boolean;
  budgetExceeded: boolean;
  savingsReminder: boolean;
  weeklySummary: boolean;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
  currency: 'VND';
  dateFormat: 'DD/MM/YYYY';
  avatarUrl: string;
  notifications: NotificationSettings;
}

export interface AppData {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  accounts: Account[];
  transfers: AccountTransfer[];
  profile: UserProfile;
  theme: 'light' | 'dark';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}

export type NavTab =
  | 'dashboard'
  | 'transactions'
  | 'categories'
  | 'budgets'
  | 'savings'
  | 'reports'
  | 'accounts'
  | 'history'
  | 'ai'
  | 'settings';
