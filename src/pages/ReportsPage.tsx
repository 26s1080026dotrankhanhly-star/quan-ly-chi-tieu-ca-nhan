import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  computeCategoryBreakdown,
  computeMonthlySeries,
  computeSummaryMetrics,
} from '../utils/calculations';
import {
  exportReportExcel,
  exportReportPDF,
  exportTransactionsCSV,
} from '../utils/exports';
import {
  formatCompactVND,
  formatDateVN,
  formatMonthVN,
  formatPercent,
  formatVND,
  getCurrentMonthKey,
  PAYMENT_METHOD_LABELS,
} from '../utils/formatters';

export function ReportsPage() {
  const { data, showToast } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [selectedYear, setSelectedYear] = useState(getCurrentMonthKey().slice(0, 4));
  const [reportScope, setReportScope] = useState<'month' | 'year'>('month');

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    data.transactions.forEach((t) => {
      if (t.date.length >= 4) years.add(t.date.slice(0, 4));
    });
    years.add(String(new Date().getFullYear()));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [data.transactions]);

  const scopedTransactions = useMemo(() => {
    const prefix = reportScope === 'month' ? selectedMonth : selectedYear;
    return data.transactions.filter((tx) => tx.date.startsWith(prefix));
  }, [data.transactions, reportScope, selectedMonth, selectedYear]);

  const scopeMetrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of scopedTransactions) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    const net = income - expense;
    const savingsRate = income > 0 ? (net / income) * 100 : 0;
    return { income, expense, net, savingsRate };
  }, [scopedTransactions]);

  const monthlySeries = useMemo(() => {
    if (reportScope === 'month') {
      return computeMonthlySeries(data.transactions, 6, selectedMonth);
    }
    return computeMonthlySeries(data.transactions, 12, `${selectedYear}-12`);
  }, [data.transactions, reportScope, selectedMonth, selectedYear]);

  const expenseCategories = useMemo(
    () => computeCategoryBreakdown(scopedTransactions, data.categories, 'expense'),
    [scopedTransactions, data.categories]
  );

  const incomeCategories = useMemo(
    () => computeCategoryBreakdown(scopedTransactions, data.categories, 'income'),
    [scopedTransactions, data.categories]
  );

  const top10Expenses = useMemo(
    () =>
      [...scopedTransactions]
        .filter((tx) => tx.type === 'expense')
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 10),
    [scopedTransactions]
  );

  const summaryAll = useMemo(
    () => computeSummaryMetrics(data.transactions, data.savingsGoals, selectedMonth),
    [data.transactions, data.savingsGoals, selectedMonth]
  );

  const isDark = data.theme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  const handleExportCSV = () => {
    exportTransactionsCSV(scopedTransactions, data.categories, data.accounts, `bao-cao-${reportScope === 'month' ? selectedMonth : selectedYear}.csv`);
    showToast({ type: 'success', title: 'Đã xuất tệp CSV báo cáo' });
  };

  const handleExportExcel = () => {
    exportReportExcel(data.transactions, data.categories, data.budgets, data.savingsGoals, data.accounts, selectedMonth);
    showToast({ type: 'success', title: 'Đã xuất báo cáo Excel (.xlsx)' });
  };

  const handleExportPDF = () => {
    exportReportPDF(data.transactions, data.categories, data.budgets, data.savingsGoals, selectedMonth);
    showToast({ type: 'success', title: 'Đã xuất báo cáo PDF (.pdf)' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Báo cáo & Phân tích tài chính</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Đánh giá dòng tiền ròng, cơ cấu thu chi theo tháng/năm và xuất báo cáo đa định dạng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Xuất Excel
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Xuất CSV
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            Xuất PDF
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Chế độ báo cáo:</span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setReportScope('month')}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                reportScope === 'month'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Theo tháng
            </button>
            <button
              type="button"
              onClick={() => setReportScope('year')}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                reportScope === 'year'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Theo năm
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {reportScope === 'month' ? (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          ) : (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Report Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Báo cáo thu nhập ({reportScope === 'month' ? formatMonthVN(selectedMonth) : `Năm ${selectedYear}`})
          </span>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatVND(scopeMetrics.income)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs text-slate-500 dark:text-slate-400">Báo cáo chi tiêu</span>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            {formatVND(scopeMetrics.expense)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs text-slate-500 dark:text-slate-400">Dòng tiền ròng (Lợi nhuận)</span>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              scopeMetrics.net >= 0 ? 'text-slate-900 dark:text-slate-100' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatVND(scopeMetrics.net)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs text-slate-500 dark:text-slate-400">Tỷ lệ tiết kiệm kỳ</span>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatPercent(scopeMetrics.savingsRate)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Quỹ tiết kiệm hiện có: {formatCompactVND(summaryAll.totalSavingsGoalsAmount)}
          </p>
        </div>
      </div>

      {/* Line Chart (Dòng tiền ròng) + Bar Chart (So sánh thu chi các tháng) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Xu hướng dòng tiền ròng ({reportScope === 'month' ? '6 tháng gần nhất' : `12 tháng năm ${selectedYear}`})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Biểu đồ đường thể hiện thặng dư tài chính ròng qua từng tháng
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactVND(Number(v))}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip
                  formatter={(value) => formatVND(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: isDark ? '#f8fafc' : '#0f172a',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="net"
                  name="Dòng tiền ròng"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#059669' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            So sánh thu nhập & chi tiêu giữa các tháng
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Biểu đồ cột đối chiếu tổng thu và tổng chi theo từng kỳ
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactVND(Number(v))}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip
                  formatter={(value) => formatVND(Number(value ?? 0))}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: isDark ? '#f8fafc' : '#0f172a',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Thu nhập" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="expense" name="Chi tiêu" fill="#1e3a8a" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Reports: Pie + Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Cơ cấu chi tiêu theo danh mục
          </h2>
          {expenseCategories.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Chưa có dữ liệu chi tiêu trong kỳ này.
            </div>
          ) : (
            <div className="h-64 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategories}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={2}
                  >
                    {expenseCategories.map((entry) => (
                      <Cell key={entry.categoryId} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatVND(Number(value ?? 0))}
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: isDark ? '#f8fafc' : '#0f172a',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Chi tiết theo danh mục (Chi tiêu & Thu nhập)
          </h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {expenseCategories.map((cat) => (
              <div key={cat.categoryId} className="space-y-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {cat.name} ({cat.count} giao dịch)
                  </span>
                  <span className="text-slate-700 dark:text-slate-300 font-semibold">
                    {formatVND(cat.amount)} · {formatPercent(cat.percentage)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, cat.percentage)}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            ))}
            {incomeCategories.length > 0 && (
              <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                  Nguồn thu nhập trong kỳ
                </p>
                {incomeCategories.map((cat) => (
                  <div key={cat.categoryId} className="flex items-center justify-between text-xs py-1 tabular-nums">
                    <span className="text-slate-700 dark:text-slate-300">{cat.name}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      +{formatVND(cat.amount)} ({formatPercent(cat.percentage)})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top 10 Largest Expenses */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Top 10 khoản chi tiêu lớn nhất
          </h2>
        </div>

        {top10Expenses.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Chưa có khoản chi tiêu nào trong kỳ báo cáo.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-16">Hạng</th>
                  <th className="py-3 px-4">Tên khoản chi</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Phương thức</th>
                  <th className="py-3 px-4">Ngày</th>
                  <th className="py-3 px-4 text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {top10Expenses.map((tx, idx) => {
                  const cat = data.categories.find((c) => c.id === tx.categoryId);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">{tx.title}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{cat?.name || 'Khác'}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {PAYMENT_METHOD_LABELS[tx.paymentMethod]}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-500 tabular-nums">
                        {formatDateVN(tx.date)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-red-600 dark:text-red-400 tabular-nums whitespace-nowrap">
                        {formatVND(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
