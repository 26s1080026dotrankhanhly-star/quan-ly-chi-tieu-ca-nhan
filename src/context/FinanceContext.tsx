import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Account,
  AccountTransfer,
  AppData,
  Budget,
  Category,
  SavingsContribution,
  SavingsGoal,
  ToastMessage,
  Transaction,
  UserProfile,
} from '../types/finance';
import { createInitialAppData, createSampleDataset, DEFAULT_ACCOUNTS, DEFAULT_CATEGORIES } from '../data/defaultData';
import { generateId } from '../utils/formatters';

const STORAGE_KEY = 'qltccn_app_data_v1';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
  onConfirm: () => void;
}

interface FinanceContextValue {
  data: AppData;
  toasts: ToastMessage[];
  confirmState: ConfirmOptions | null;
  transactionModalOpen: boolean;
  editingTransaction: Transaction | null;
  openAddTransaction: (defaultType?: 'income' | 'expense') => void;
  openEditTransaction: (tx: Transaction) => void;
  closeTransactionModal: () => void;
  defaultModalType: 'income' | 'expense';

  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (opts: ConfirmOptions) => void;
  closeConfirm: () => void;

  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;

  // Transactions CRUD
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id'>>) => void;
  deleteTransaction: (id: string) => void;

  // Categories CRUD
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Omit<Category, 'id'>>) => void;
  deleteCategory: (id: string) => void;

  // Budgets CRUD
  upsertBudget: (budget: Omit<Budget, 'id'> & { id?: string }) => void;
  deleteBudget: (id: string) => void;

  // Savings Goals CRUD
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'contributions'>) => void;
  updateSavingsGoal: (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => void;
  deleteSavingsGoal: (id: string) => void;
  contributeToGoal: (goalId: string, contribution: Omit<SavingsContribution, 'id' | 'goalId'>) => void;

  // Accounts & Transfers
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, updates: Partial<Omit<Account, 'id'>>) => void;
  deleteAccount: (id: string) => void;
  transferBetweenAccounts: (transfer: Omit<AccountTransfer, 'id'>) => void;

  // Settings & Data management
  updateProfile: (updates: Partial<UserProfile>) => void;
  clearSampleData: () => void;
  restoreSampleData: () => void;
  resetAllData: () => void;
  importBackupData: (rawJson: string) => boolean;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function loadInitialData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const fallback = createInitialAppData();
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fallback.budgets,
      savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : fallback.savingsGoals,
      accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : DEFAULT_ACCOUNTS,
      transfers: Array.isArray(parsed.transfers) ? parsed.transfers : fallback.transfers,
      profile: parsed.profile ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return createInitialAppData();
  }
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(loadInitialData);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [defaultModalType, setDefaultModalType] = useState<'income' | 'expense'>('expense');

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('Không thể lưu dữ liệu vào LocalStorage:', err);
    }
  }, [data]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const requestConfirm = useCallback((opts: ConfirmOptions) => {
    setConfirmState(opts);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const openAddTransaction = useCallback((defaultType: 'income' | 'expense' = 'expense') => {
    setEditingTransaction(null);
    setDefaultModalType(defaultType);
    setTransactionModalOpen(true);
  }, []);

  const openEditTransaction = useCallback((tx: Transaction) => {
    setEditingTransaction(tx);
    setDefaultModalType(tx.type);
    setTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setTransactionModalOpen(false);
    setEditingTransaction(null);
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setData((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const addTransaction = useCallback(
    (tx: Omit<Transaction, 'id'>) => {
      const created: Transaction = { ...tx, id: generateId('tx'), isSample: false };
      setData((prev) => ({
        ...prev,
        transactions: [created, ...prev.transactions],
      }));
      showToast({
        type: 'success',
        title: tx.type === 'income' ? 'Đã thêm khoản thu nhập' : 'Đã thêm khoản chi tiêu',
        description: tx.title,
      });
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id: string, updates: Partial<Omit<Transaction, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...updates, isSample: false } : t)),
      }));
      showToast({ type: 'success', title: 'Đã cập nhật giao dịch' });
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
      }));
      showToast({ type: 'success', title: 'Đã xóa giao dịch' });
    },
    [showToast]
  );

  const addCategory = useCallback(
    (cat: Omit<Category, 'id'>) => {
      const created: Category = { ...cat, id: generateId('cat') };
      setData((prev) => ({
        ...prev,
        categories: [...prev.categories, created],
      }));
      showToast({ type: 'success', title: 'Đã thêm danh mục mới', description: cat.name });
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Omit<Category, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
      showToast({ type: 'success', title: 'Đã cập nhật danh mục' });
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.categories.find((c) => c.id === id);
        if (!target) return prev;
        const fallbackId = target.type === 'income' ? 'cat_inc_other' : 'cat_exp_other';
        return {
          ...prev,
          categories: prev.categories.filter((c) => c.id !== id),
          transactions: prev.transactions.map((t) =>
            t.categoryId === id ? { ...t, categoryId: fallbackId } : t
          ),
          budgets: prev.budgets.filter((b) => b.categoryId !== id),
        };
      });
      showToast({ type: 'success', title: 'Đã xóa danh mục' });
    },
    [showToast]
  );

  const upsertBudget = useCallback(
    (budget: Omit<Budget, 'id'> & { id?: string }) => {
      setData((prev) => {
        const existing = prev.budgets.find(
          (b) => b.id === budget.id || (b.categoryId === budget.categoryId && b.month === budget.month)
        );
        if (existing) {
          return {
            ...prev,
            budgets: prev.budgets.map((b) =>
              b.id === existing.id ? { ...b, amount: budget.amount, isSample: false } : b
            ),
          };
        }
        return {
          ...prev,
          budgets: [...prev.budgets, { ...budget, id: generateId('bdg'), isSample: false }],
        };
      });
      showToast({ type: 'success', title: 'Đã lưu thiết lập ngân sách' });
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        budgets: prev.budgets.filter((b) => b.id !== id),
      }));
      showToast({ type: 'success', title: 'Đã xóa ngân sách' });
    },
    [showToast]
  );

  const addSavingsGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id' | 'contributions'>) => {
      const created: SavingsGoal = {
        ...goal,
        id: generateId('goal'),
        contributions:
          goal.currentAmount > 0
            ? [
                {
                  id: generateId('sc'),
                  goalId: '',
                  amount: goal.currentAmount,
                  date: new Date().toISOString().slice(0, 10),
                  accountId: 'acc_savings',
                  note: 'Số tiền ban đầu',
                },
              ]
            : [],
        isSample: false,
      };
      if (created.contributions[0]) created.contributions[0].goalId = created.id;

      setData((prev) => ({
        ...prev,
        savingsGoals: [created, ...prev.savingsGoals],
      }));
      showToast({ type: 'success', title: 'Đã tạo mục tiêu tiết kiệm', description: goal.name });
    },
    [showToast]
  );

  const updateSavingsGoal = useCallback(
    (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.map((g) => (g.id === id ? { ...g, ...updates, isSample: false } : g)),
      }));
      showToast({ type: 'success', title: 'Đã cập nhật mục tiêu tiết kiệm' });
    },
    [showToast]
  );

  const deleteSavingsGoal = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.filter((g) => g.id !== id),
      }));
      showToast({ type: 'success', title: 'Đã xóa mục tiêu tiết kiệm' });
    },
    [showToast]
  );

  const contributeToGoal = useCallback(
    (goalId: string, contribution: Omit<SavingsContribution, 'id' | 'goalId'>) => {
      const entry: SavingsContribution = {
        ...contribution,
        id: generateId('sc'),
        goalId,
      };
      setData((prev) => {
        const savingsAcc = prev.accounts.find((a) => a.type === 'savings');
        const shouldRecordTransfer =
          savingsAcc && contribution.accountId && contribution.accountId !== savingsAcc.id;

        const nextTransfers = shouldRecordTransfer
          ? [
              {
                id: generateId('tr'),
                fromAccountId: contribution.accountId,
                toAccountId: savingsAcc.id,
                amount: contribution.amount,
                date: contribution.date,
                note: `Đóng góp mục tiêu tiết kiệm: ${
                  prev.savingsGoals.find((g) => g.id === goalId)?.name || ''
                }`,
              },
              ...prev.transfers,
            ]
          : prev.transfers;

        return {
          ...prev,
          transfers: nextTransfers,
          savingsGoals: prev.savingsGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  currentAmount: g.currentAmount + contribution.amount,
                  contributions: [entry, ...g.contributions],
                  isSample: false,
                }
              : g
          ),
        };
      });
      showToast({ type: 'success', title: 'Đã ghi nhận khoản đóng góp tiết kiệm' });
    },
    [showToast]
  );

  const addAccount = useCallback(
    (account: Omit<Account, 'id'>) => {
      const created: Account = { ...account, id: generateId('acc') };
      setData((prev) => ({ ...prev, accounts: [...prev.accounts, created] }));
      showToast({ type: 'success', title: 'Đã thêm tài khoản mới', description: account.name });
    },
    [showToast]
  );

  const updateAccount = useCallback(
    (id: string, updates: Partial<Omit<Account, 'id'>>) => {
      setData((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      }));
      showToast({ type: 'success', title: 'Đã cập nhật tài khoản' });
    },
    [showToast]
  );

  const deleteAccount = useCallback(
    (id: string) => {
      setData((prev) => {
        if (prev.accounts.length <= 1) return prev;
        const fallbackId = prev.accounts.find((a) => a.id !== id)?.id || '';
        return {
          ...prev,
          accounts: prev.accounts.filter((a) => a.id !== id),
          transactions: prev.transactions.map((t) =>
            t.accountId === id ? { ...t, accountId: fallbackId } : t
          ),
        };
      });
      showToast({ type: 'success', title: 'Đã xóa tài khoản' });
    },
    [showToast]
  );

  const transferBetweenAccounts = useCallback(
    (transfer: Omit<AccountTransfer, 'id'>) => {
      const created: AccountTransfer = { ...transfer, id: generateId('tr') };
      setData((prev) => ({
        ...prev,
        transfers: [created, ...prev.transfers],
      }));
      showToast({ type: 'success', title: 'Đã chuyển tiền giữa các tài khoản' });
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setData((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates },
      }));
      showToast({ type: 'success', title: 'Đã lưu thông tin cài đặt' });
    },
    [showToast]
  );

  const clearSampleData = useCallback(() => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => !t.isSample),
      budgets: prev.budgets.filter((b) => !b.isSample),
      savingsGoals: prev.savingsGoals.filter((g) => !g.isSample),
      transfers: prev.transfers.filter((tr) => !tr.id.startsWith('tr_s_')),
    }));
    showToast({ type: 'info', title: 'Đã xóa toàn bộ dữ liệu mẫu' });
  }, [showToast]);

  const restoreSampleData = useCallback(() => {
    const sample = createSampleDataset();
    setData((prev) => ({
      ...prev,
      transactions: [
        ...prev.transactions.filter((t) => !t.isSample),
        ...sample.transactions,
      ],
      budgets: [...prev.budgets.filter((b) => !b.isSample), ...sample.budgets],
      savingsGoals: [
        ...prev.savingsGoals.filter((g) => !g.isSample),
        ...sample.savingsGoals,
      ],
      transfers: [
        ...prev.transfers.filter((tr) => !tr.id.startsWith('tr_s_')),
        ...sample.transfers,
      ],
    }));
    showToast({ type: 'success', title: 'Đã khôi phục dữ liệu mẫu trải nghiệm' });
  }, [showToast]);

  const resetAllData = useCallback(() => {
    const fresh = createInitialAppData();
    setData({
      ...fresh,
      transactions: [],
      budgets: [],
      savingsGoals: [],
      transfers: [],
    });
    showToast({ type: 'info', title: 'Đã đặt lại dữ liệu về trạng thái trống' });
  }, [showToast]);

  const importBackupData = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<AppData>;
        if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
          showToast({ type: 'error', title: 'Tệp sao lưu không hợp lệ' });
          return false;
        }
        setData((prev) => ({
          ...prev,
          transactions: parsed.transactions ?? prev.transactions,
          categories: parsed.categories ?? prev.categories,
          budgets: Array.isArray(parsed.budgets) ? parsed.budgets : prev.budgets,
          savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : prev.savingsGoals,
          accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0 ? parsed.accounts : prev.accounts,
          transfers: Array.isArray(parsed.transfers) ? parsed.transfers : prev.transfers,
          profile: parsed.profile ? { ...prev.profile, ...parsed.profile } : prev.profile,
        }));
        showToast({ type: 'success', title: 'Đã khôi phục dữ liệu từ bản sao lưu' });
        return true;
      } catch {
        showToast({ type: 'error', title: 'Không thể đọc tệp JSON sao lưu' });
        return false;
      }
    },
    [showToast]
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      data,
      toasts,
      confirmState,
      transactionModalOpen,
      editingTransaction,
      defaultModalType,
      openAddTransaction,
      openEditTransaction,
      closeTransactionModal,
      showToast,
      dismissToast,
      requestConfirm,
      closeConfirm,
      toggleTheme,
      setTheme,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      upsertBudget,
      deleteBudget,
      addSavingsGoal,
      updateSavingsGoal,
      deleteSavingsGoal,
      contributeToGoal,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      updateProfile,
      clearSampleData,
      restoreSampleData,
      resetAllData,
      importBackupData,
    }),
    [
      data,
      toasts,
      confirmState,
      transactionModalOpen,
      editingTransaction,
      defaultModalType,
      openAddTransaction,
      openEditTransaction,
      closeTransactionModal,
      showToast,
      dismissToast,
      requestConfirm,
      closeConfirm,
      toggleTheme,
      setTheme,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      upsertBudget,
      deleteBudget,
      addSavingsGoal,
      updateSavingsGoal,
      deleteSavingsGoal,
      contributeToGoal,
      addAccount,
      updateAccount,
      deleteAccount,
      transferBetweenAccounts,
      updateProfile,
      clearSampleData,
      restoreSampleData,
      resetAllData,
      importBackupData,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance phải được dùng trong FinanceProvider');
  return ctx;
}
