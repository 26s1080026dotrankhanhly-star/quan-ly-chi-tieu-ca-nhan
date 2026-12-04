import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { NavTab, TimeRangeFilter } from '../types/finance';
import {
  computeBudgetStatuses,
  computeCategoryBreakdown,
  computeMonthlySeries,
  computeSummaryMetrics,
  isDateInTimeRange,
} from '../utils/calculations';
import {
  formatCompactVND,
  formatDateVN,
  formatMonthVN,
  formatPercent,
  formatVND,
  getCurrentMonthKey,
  PAYMENT_METHOD_LABELS,
  shiftMonthKey,
} from '../utils/formatters';
import { CategoryIcon } from '../components/CategoryIcon';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

const NAVY_PINK_PALETTE = [
  '#0F274A',
  '#DB2777',
  '#2563EB',
  '#F43F5E',
  '#1E40AF',
  '#EC4899',
  '#475569',
  '#BE185D',
];

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { data, openAddTransaction, openEditTransaction, clearSampleData, requestConfirm } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [monthsWindow, setMonthsWindow] = useState<6 | 12>(6);
  const [chartRange, setChartRange] = useState<TimeRangeFilter>('month');

  const prevMonth = shiftMonthKey(selectedMonth, -1);

  const summary = useMemo(
    () => computeSummaryMetrics(data.transactions, data.savingsGoals, selectedMonth),
    [data.transactions, data.savingsGoals, selectedMonth]
  );

  const prevSummary = useMemo(
    () => computeSummaryMetrics(data.transactions, data.savingsGoals, prevMonth),
    [data.transactions, data.savingsGoals, prevMonth]
  );

  const monthlySeries = useMemo(
    () => computeMonthlySeries(data.transactions, monthsWindow, selectedMonth),
    [data.transactions, monthsWindow, selectedMonth]
  );

  const scopedTransactions = useMemo(
    () => data.transactions.filter((tx) => isDateInTimeRange(tx.date, chartRange, selectedMonth)),
    [data.transactions, chartRange, selectedMonth]
  );

  const categoryExpenses = useMemo(
    () => computeCategoryBreakdown(scopedTransactions, data.categories, 'expense'),
    [scopedTransactions, data.categories]
  );

  const budgetStatuses = useMemo(
    () => computeBudgetStatuses(data.budgets, data.transactions, data.categories, selectedMonth),
    [data.budgets, data.transactions, data.categories, selectedMonth]
  );

  const alertBudgets = budgetStatuses.filter((b) => b.status === 'warning' || b.status === 'exceeded');

  const recentTransactions = useMemo(
    () =>
      [...data.transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    [data.transactions]
  );

  const largestExpenses = useMemo(
    () =>
      [...scopedTransactions]
        .filter((tx) => tx.type === 'expense')
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5),
    [scopedTransactions]
  );

  const hasSampleData = data.transactions.some((t) => t.isSample) || data.savingsGoals.some((g) => g.isSample);

  const incomeDiffPct =
    prevSummary.monthIncome > 0
      ? ((summary.monthIncome - prevSummary.monthIncome) / prevSummary.monthIncome) * 100
      : 0;
  const expenseDiffPct =
    prevSummary.monthExpense > 0
      ? ((summary.monthExpense - prevSummary.monthExpense) / prevSummary.monthExpense) * 100
      : 0;

  const monthlyTotalsSummary = useMemo(() => {
    const count = monthlySeries.length || 1;
    const avgInc = monthlySeries.reduce((s, p) => s + p.income, 0) / count;
    const avgExp = monthlySeries.reduce((s, p) => s + p.expense, 0) / count;
    return { avgInc, avgExp, avgNet: avgInc - avgExp };
  }, [monthlySeries]);

  const isDark = data.theme === 'dark';
  const gridStroke = isDark ? '#1B2F52' : '#E2E8F0';
  const axisTickColor = isDark ? '#94A3B8' : '#64748B';
  const incomeBarColor = isDark ? '#3B82F6' : '#0F274A';
  const expenseBarColor = '#DB2777';
  const netLineColor = isDark ? '#F472B6' : '#0284C7';

  const incomeVsExpenseMax = Math.max(summary.monthIncome, summary.monthExpense, 1);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Tier 1: Dashboard Greeting, Month Switcher & Quick Entry */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-black dark:text-white text-balance">
            Tổng quan tài chính
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-400 mt-0.5">
            Xin chào {data.profile.fullName} · Theo dõi dòng tiền và mục tiêu tích lũy {formatMonthVN(selectedMonth)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Month Switcher */}
          <div className="inline-flex items-center rounded-xl bg-white dark:bg-[#0D1A30] border border-pink-200 dark:border-[#1B2F52] p-1">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              className="p-1.5 rounded-lg text-black dark:text-slate-300 hover:bg-pink-50 dark:hover:bg-[#162847] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Tháng trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs sm:text-sm font-semibold text-black dark:text-white whitespace-nowrap tabular-nums">
              {formatMonthVN(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              className="p-1.5 rounded-lg text-black dark:text-slate-300 hover:bg-pink-50 dark:hover:bg-[#162847] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Tháng sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAddTransaction('income')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#0B1F3A]/30 dark:border-[#244574] bg-white dark:bg-[#0D1A30] text-black dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#162847] transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4 text-black dark:text-sky-400" />
            Thu nhập
          </button>

          <button
            type="button"
            onClick={() => openAddTransaction('expense')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            Chi tiêu
          </button>
        </div>
      </div>

      {/* Sample Data Notice */}
      {hasSampleData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] text-xs sm:text-sm">
          <p className="text-slate-600 dark:text-slate-300">
            Hệ thống đang hiển thị bộ dữ liệu mẫu để bạn trải nghiệm biểu đồ và báo cáo thực tế.
          </p>
          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Xóa dữ liệu mẫu',
                message:
                  'Toàn bộ giao dịch, ngân sách và mục tiêu tiết kiệm mẫu sẽ được xóa. Dữ liệu bạn tự thêm sẽ được giữ nguyên.',
                confirmText: 'Xóa dữ liệu mẫu',
                danger: true,
                onConfirm: clearSampleData,
              })
            }
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-pink-200 dark:border-pink-900 text-pink-700 dark:text-pink-300 hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Xóa dữ liệu mẫu
          </button>
        </div>
      )}

      {/* Budget Alert Banner */}
      {alertBudgets.length > 0 && (
        <div className="rounded-xl border border-pink-200 dark:border-pink-900/70 bg-pink-50/70 dark:bg-pink-950/25 p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-pink-100 dark:bg-pink-900/50 text-pink-700 dark:text-pink-300 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                  Cảnh báo ngân sách {formatMonthVN(selectedMonth)}
                </h3>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {alertBudgets.map((item) => (
                    <span key={item.budget.id} className="tabular-nums">
                      <span
                        className={
                          item.status === 'exceeded'
                            ? 'font-semibold text-red-600 dark:text-red-400'
                            : 'font-semibold text-pink-700 dark:text-pink-300'
                        }
                      >
                        {item.categoryName}: {formatPercent(item.percentage)}
                      </span>{' '}
                      ({formatVND(item.spent)} / {formatVND(item.budget.amount)})
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('budgets')}
              className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-white dark:bg-[#0D1A30] border border-pink-200 dark:border-pink-800 text-[#0B1F3A] dark:text-white hover:bg-pink-50 dark:hover:bg-[#162847] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              Xem ngân sách
            </button>
          </div>
        </div>
      )}

      {/* Tier 2: 4 Prominent KPI Cards (Số dư, Tổng thu nhập, Tổng chi tiêu, Tiết kiệm) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Tổng số dư hiện tại */}
        <div className="rounded-2xl bg-gradient-to-br from-white via-[#FFF5FA] to-[#FFE0EE] dark:from-[#0B1F3A] dark:to-[#153663] text-black dark:text-white p-5 sm:p-6 border-2 border-[#0B1F3A] dark:border-[#1E447A] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-black dark:text-slate-200">Tổng số dư hiện tại</span>
            <div className="w-9 h-9 rounded-xl bg-pink-200 dark:bg-pink-500/20 text-black dark:text-pink-300 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-black dark:text-white tabular-nums leading-tight">
              {formatVND(summary.totalBalance)}
            </p>
            <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              Tổng thu {formatCompactVND(summary.totalIncome)} · Tổng chi {formatCompactVND(summary.totalExpense)}
            </p>
          </div>
        </div>

        {/* Card 2: Tổng thu nhập */}
        <div className="rounded-2xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-black dark:text-slate-300">
              Tổng thu nhập tháng
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#0B1F3A]/10 dark:bg-sky-500/15 text-black dark:text-sky-300 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-black dark:text-white tabular-nums leading-tight">
              {formatVND(summary.monthIncome)}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 tabular-nums">
              {prevSummary.monthIncome > 0 ? (
                <>
                  {incomeDiffPct >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400 shrink-0" />
                  )}
                  <span>
                    {incomeDiffPct >= 0 ? '+' : ''}
                    {formatPercent(incomeDiffPct)} so với tháng trước
                  </span>
                </>
              ) : (
                <span>Chưa có dữ liệu tháng trước</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Tổng chi tiêu */}
        <div className="rounded-2xl bg-white dark:bg-[#0D1A30] border border-pink-200 dark:border-pink-900/50 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-black dark:text-slate-300">
              Tổng chi tiêu tháng
            </span>
            <div className="w-9 h-9 rounded-xl bg-pink-100 dark:bg-pink-950/60 text-black dark:text-pink-400 flex items-center justify-center shrink-0">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-black dark:text-pink-400 tabular-nums leading-tight">
              {formatVND(summary.monthExpense)}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-400 tabular-nums">
              {prevSummary.monthExpense > 0 ? (
                <>
                  {expenseDiffPct <= 0 ? (
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <TrendingUp className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400 shrink-0" />
                  )}
                  <span>
                    {expenseDiffPct >= 0 ? '+' : ''}
                    {formatPercent(expenseDiffPct)} so với tháng trước
                  </span>
                </>
              ) : (
                <span>Chưa có dữ liệu tháng trước</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Tiết kiệm */}
        <div className="rounded-2xl bg-gradient-to-br from-white to-pink-50 dark:from-[#0D1A30] dark:to-[#181B36] border border-pink-200 dark:border-[#283B66] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-black dark:text-slate-300">
              Quỹ tiết kiệm & Tỷ lệ
            </span>
            <div className="w-9 h-9 rounded-xl bg-pink-200 dark:bg-pink-600 text-black dark:text-white flex items-center justify-center shrink-0">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl sm:text-[26px] font-bold tracking-tight text-black dark:text-white tabular-nums leading-tight">
              {formatVND(summary.totalSavingsGoalsAmount)}
            </p>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 tabular-nums">
              <span>
                Tỷ lệ tiết kiệm:{' '}
                <strong className="text-black dark:text-white">
                  {formatPercent(summary.monthSavingsRate)}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('savings')}
                className="font-semibold text-pink-700 dark:text-pink-400 hover:underline"
              >
                Mục tiêu
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tier 3: Main Charts Row (Biểu đồ thu chi theo tháng + Phân bổ chi tiêu theo danh mục) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Biểu đồ thu chi theo tháng */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Biểu đồ thu chi theo tháng
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                So sánh tổng thu nhập, tổng chi tiêu và dòng tiền ròng qua các tháng
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-pink-50 dark:bg-[#132544] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setMonthsWindow(6)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  monthsWindow === 6
                    ? 'bg-pink-300 text-black dark:bg-pink-600 dark:text-white'
                    : 'text-black/70 dark:text-slate-300 hover:text-black dark:hover:text-white'
                }`}
              >
                6 tháng
              </button>
              <button
                type="button"
                onClick={() => setMonthsWindow(12)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  monthsWindow === 12
                    ? 'bg-pink-300 text-black dark:bg-pink-600 dark:text-white'
                    : 'text-black/70 dark:text-slate-300 hover:text-black dark:hover:text-white'
                }`}
              >
                12 tháng
              </button>
            </div>
          </div>

          {data.transactions.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">Chưa có dữ liệu giao dịch để vẽ biểu đồ.</p>
              <button
                type="button"
                onClick={() => openAddTransaction('expense')}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:text-white"
              >
                <Plus className="w-4 h-4" />
                Thêm giao dịch đầu tiên
              </button>
            </div>
          ) : (
            <>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={monthlySeries} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(v) => formatCompactVND(Number(v))}
                      tick={{ fill: axisTickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={54}
                    />
                    <Tooltip
                      formatter={(value) => formatVND(Number(value ?? 0))}
                      contentStyle={{
                        backgroundColor: isDark ? '#0B1F3A' : '#FFFFFF',
                        borderColor: isDark ? '#244574' : '#E2E8F0',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: isDark ? '#F8FAFC' : '#0B1F3A',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                    <Bar
                      dataKey="income"
                      name="Thu nhập"
                      fill={incomeBarColor}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={24}
                    />
                    <Bar
                      dataKey="expense"
                      name="Chi tiêu"
                      fill={expenseBarColor}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={24}
                    />
                    <Line
                      type="monotone"
                      dataKey="net"
                      name="Dòng tiền ròng"
                      stroke={netLineColor}
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: netLineColor }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-[#1B2F52] grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">TB thu / tháng</span>
                  <span className="font-semibold text-[#0B1F3A] dark:text-white mt-0.5 block">
                    {formatCompactVND(monthlyTotalsSummary.avgInc)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">TB chi / tháng</span>
                  <span className="font-semibold text-pink-600 dark:text-pink-400 mt-0.5 block">
                    {formatCompactVND(monthlyTotalsSummary.avgExp)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block">TB ròng / tháng</span>
                  <span className="font-semibold text-slate-900 dark:text-sky-300 mt-0.5 block">
                    {formatCompactVND(monthlyTotalsSummary.avgNet)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Biểu đồ phân bổ chi tiêu theo danh mục */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  Cơ cấu chi tiêu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tỷ trọng theo từng danh mục
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-pink-50 dark:bg-[#132544]">
                {(
                  [
                    { id: 'week', label: 'Tuần' },
                    { id: 'month', label: 'Tháng' },
                    { id: 'year', label: 'Năm' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChartRange(opt.id)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      chartRange === opt.id
                        ? 'bg-pink-300 text-black dark:bg-pink-600 dark:text-white'
                        : 'text-black/70 dark:text-slate-300 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {categoryExpenses.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Chưa có khoản chi tiêu nào trong khoảng thời gian đã chọn.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 items-center gap-4">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryExpenses}
                        dataKey="amount"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={2}
                      >
                        {categoryExpenses.map((entry, idx) => (
                          <Cell
                            key={entry.categoryId}
                            fill={NAVY_PINK_PALETTE[idx % NAVY_PINK_PALETTE.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatVND(Number(value ?? 0))}
                        contentStyle={{
                          backgroundColor: isDark ? '#0B1F3A' : '#FFFFFF',
                          borderColor: isDark ? '#244574' : '#E2E8F0',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: isDark ? '#F8FAFC' : '#0B1F3A',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {categoryExpenses.slice(0, 6).map((item, idx) => (
                    <div key={item.categoryId} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: NAVY_PINK_PALETTE[idx % NAVY_PINK_PALETTE.length] }}
                        />
                        <span className="text-slate-700 dark:text-slate-300 truncate">{item.name}</span>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="font-semibold text-[#0B1F3A] dark:text-white">
                          {formatPercent(item.percentage)}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {formatCompactVND(item.amount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mini Cân đối thu chi trong tháng */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[#1B2F52] space-y-2.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Cân đối {formatMonthVN(selectedMonth)}
              </span>
              <span
                className={`font-bold ${
                  summary.monthIncome - summary.monthExpense >= 0
                    ? 'text-[#0B1F3A] dark:text-sky-300'
                    : 'text-pink-600 dark:text-pink-400'
                }`}
              >
                {formatVND(summary.monthIncome - summary.monthExpense)}
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#132544] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0B1F3A] dark:bg-sky-500"
                  style={{ width: `${Math.min(100, (summary.monthIncome / incomeVsExpenseMax) * 100)}%` }}
                />
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#132544] overflow-hidden">
                <div
                  className="h-full rounded-full bg-pink-600"
                  style={{ width: `${Math.min(100, (summary.monthExpense / incomeVsExpenseMax) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tier 4: Recent Transactions & Largest Expenses + Budget Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Giao dịch gần đây */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-[#1B2F52]">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Giao dịch gần đây
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-semibold text-pink-600 dark:text-pink-400 hover:underline whitespace-nowrap min-h-[36px] flex items-center"
            >
              Xem tất cả
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Chưa có giao dịch nào được ghi nhận.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1B2F52]">
              {recentTransactions.map((tx) => {
                const cat = data.categories.find((c) => c.id === tx.categoryId);
                return (
                  <div
                    key={tx.id}
                    onClick={() => openEditTransaction(tx)}
                    className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-[#132544]/60 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.type === 'income'
                            ? 'bg-[#0B1F3A]/8 text-[#0B1F3A] dark:bg-sky-500/15 dark:text-sky-300'
                            : 'bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400'
                        }`}
                      >
                        <CategoryIcon name={cat?.icon || 'Package'} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {cat?.name || 'Khác'} · {PAYMENT_METHOD_LABELS[tx.paymentMethod]} · {formatDateVN(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                        tx.type === 'income'
                          ? 'text-[#0B1F3A] dark:text-sky-300'
                          : 'text-pink-600 dark:text-pink-400'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatVND(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Các khoản chi tiêu lớn nhất */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0D1A30] border border-slate-200 dark:border-[#1B2F52] overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-[#1B2F52]">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Chi tiêu lớn nhất
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-pink-600 dark:text-pink-400 hover:underline whitespace-nowrap min-h-[36px] flex items-center"
            >
              Xem báo cáo
            </button>
          </div>

          {largestExpenses.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Chưa có khoản chi tiêu nào trong kỳ này.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1B2F52]">
              {largestExpenses.map((tx, idx) => {
                const cat = data.categories.find((c) => c.id === tx.categoryId);
                return (
                  <div key={tx.id} className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-xs font-mono font-semibold text-slate-400 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B1F3A] dark:text-white truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {cat?.name || 'Khác'} · {formatDateVN(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-pink-600 dark:text-pink-400 tabular-nums whitespace-nowrap shrink-0">
                      {formatVND(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
