import {
  Account,
  AccountTransfer,
  Budget,
  Category,
  SavingsGoal,
  TimeRangeFilter,
  Transaction,
} from '../types/finance';
import { getCurrentMonthKey, getTodayISO, shiftMonthKey } from './formatters';

export interface SummaryMetrics {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  totalIncome: number;
  totalExpense: number;
  totalSavingsGoalsAmount: number;
  monthSavingsRate: number;
  overallSavingsRate: number;
}

export function isDateInTimeRange(dateStr: string, range: TimeRangeFilter, referenceMonth?: string): boolean {
  if (range === 'all') return true;
  if (!dateStr) return false;
  const todayStr = getTodayISO();
  const today = new Date(`${todayStr}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);

  if (range === 'day') {
    return dateStr === todayStr;
  }
  if (range === 'week') {
    const dayOfWeek = today.getDay() === 0 ? 7 : today.getDay(); // Mon=1 .. Sun=7
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek - 1));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return target >= monday && target <= sunday;
  }
  if (range === 'month') {
    const monthKey = referenceMonth || getCurrentMonthKey();
    return dateStr.startsWith(monthKey);
  }
  if (range === 'year') {
    const yearKey = (referenceMonth || getCurrentMonthKey()).slice(0, 4);
    return dateStr.startsWith(yearKey);
  }
  return true;
}

export function computeSummaryMetrics(
  transactions: Transaction[],
  savingsGoals: SavingsGoal[],
  monthKey = getCurrentMonthKey()
): SummaryMetrics {
  let totalIncome = 0;
  let totalExpense = 0;
  let monthIncome = 0;
  let monthExpense = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amt;
      if (tx.date.startsWith(monthKey)) monthIncome += amt;
    } else {
      totalExpense += amt;
      if (tx.date.startsWith(monthKey)) monthExpense += amt;
    }
  }

  // Công thức: Số dư = Tổng thu nhập - Tổng chi tiêu
  const totalBalance = totalIncome - totalExpense;

  // Công thức: Tiền tiết kiệm = Số tiền đã dành cho các mục tiêu tiết kiệm
  const totalSavingsGoalsAmount = savingsGoals.reduce((sum, g) => sum + (Number(g.currentAmount) || 0), 0);

  // Công thức: Tỷ lệ tiết kiệm = (Thu nhập - Chi tiêu) / Thu nhập × 100%
  const monthSavingsRate = monthIncome > 0 ? ((monthIncome - monthExpense) / monthIncome) * 100 : 0;
  const overallSavingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  return {
    totalBalance,
    monthIncome,
    monthExpense,
    totalIncome,
    totalExpense,
    totalSavingsGoalsAmount,
    monthSavingsRate,
    overallSavingsRate,
  };
}

export function computeAccountBalances(
  accounts: Account[],
  transactions: Transaction[],
  transfers: AccountTransfer[]
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const acc of accounts) {
    balances[acc.id] = Number(acc.initialBalance) || 0;
  }
  for (const tx of transactions) {
    if (balances[tx.accountId] === undefined) continue;
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      balances[tx.accountId] += amt;
    } else {
      balances[tx.accountId] -= amt;
    }
  }
  for (const tr of transfers) {
    const amt = Number(tr.amount) || 0;
    if (balances[tr.fromAccountId] !== undefined) {
      balances[tr.fromAccountId] -= amt;
    }
    if (balances[tr.toAccountId] !== undefined) {
      balances[tr.toAccountId] += amt;
    }
  }
  return balances;
}

export interface BudgetStatus {
  budget: Budget;
  categoryName: string;
  categoryColor: string;
  spent: number;
  percentage: number;
  remaining: number;
  status: 'normal' | 'warning' | 'exceeded';
}

export function computeBudgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
  monthKey = getCurrentMonthKey()
): BudgetStatus[] {
  const monthExpenses = transactions.filter(
    (tx) => tx.type === 'expense' && tx.date.startsWith(monthKey)
  );
  const totalMonthExpense = monthExpenses.reduce((sum, tx) => sum + tx.amount, 0);

  return budgets
    .filter((b) => b.month === monthKey)
    .map((b) => {
      const isOverall = b.categoryId === 'OVERALL';
      const cat = categories.find((c) => c.id === b.categoryId);
      const spent = isOverall
        ? totalMonthExpense
        : monthExpenses
            .filter((tx) => tx.categoryId === b.categoryId)
            .reduce((sum, tx) => sum + tx.amount, 0);

      const percentage = b.amount > 0 ? (spent / b.amount) * 100 : 0;
      const status: BudgetStatus['status'] =
        percentage > 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'normal';

      return {
        budget: b,
        categoryName: isOverall ? 'Ngân sách tổng tháng' : cat?.name || 'Danh mục đã xóa',
        categoryColor: isOverall ? '#1e3a8a' : cat?.color || '#64748b',
        spent,
        percentage,
        remaining: b.amount - spent,
        status,
      };
    })
    .sort((a, b) => {
      if (a.budget.categoryId === 'OVERALL') return -1;
      if (b.budget.categoryId === 'OVERALL') return 1;
      return b.percentage - a.percentage;
    });
}

export interface MonthlySeriesPoint {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
  net: number;
  savingsRate: number;
}

export function computeMonthlySeries(
  transactions: Transaction[],
  monthsCount = 6,
  endMonth = getCurrentMonthKey()
): MonthlySeriesPoint[] {
  const points: MonthlySeriesPoint[] = [];
  for (let i = monthsCount - 1; i >= 0; i--) {
    const mk = shiftMonthKey(endMonth, -i);
    const [y, m] = mk.split('-');
    let income = 0;
    let expense = 0;
    for (const tx of transactions) {
      if (tx.date.startsWith(mk)) {
        if (tx.type === 'income') income += tx.amount;
        else expense += tx.amount;
      }
    }
    const net = income - expense;
    const savingsRate = income > 0 ? (net / income) * 100 : 0;
    points.push({
      monthKey: mk,
      label: `T${Number(m)}/${y.slice(2)}`,
      income,
      expense,
      net,
      savingsRate,
    });
  }
  return points;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  type: 'income' | 'expense'
): CategoryBreakdownItem[] {
  const filtered = transactions.filter((tx) => tx.type === type);
  const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);
  const map = new Map<string, { amount: number; count: number }>();

  for (const tx of filtered) {
    const cur = map.get(tx.categoryId) || { amount: 0, count: 0 };
    cur.amount += tx.amount;
    cur.count += 1;
    map.set(tx.categoryId, cur);
  }

  const result: CategoryBreakdownItem[] = [];
  for (const [catId, val] of map.entries()) {
    const cat = categories.find((c) => c.id === catId);
    result.push({
      categoryId: catId,
      name: cat?.name || 'Khác',
      color: cat?.color || '#64748b',
      amount: val.amount,
      percentage: total > 0 ? (val.amount / total) * 100 : 0,
      count: val.count,
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}
