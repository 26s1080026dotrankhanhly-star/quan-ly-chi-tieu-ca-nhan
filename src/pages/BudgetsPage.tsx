import React, { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Edit2, Plus, Trash2, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { computeBudgetStatuses } from '../utils/calculations';
import { formatCompactVND, formatMonthVN, formatPercent, formatVND, getCurrentMonthKey } from '../utils/formatters';

export function BudgetsPage() {
  const { data, upsertBudget, deleteBudget, requestConfirm } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [categoryId, setCategoryId] = useState('OVERALL');
  const [amountStr, setAmountStr] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const expenseCategories = useMemo(
    () => data.categories.filter((c) => c.type === 'expense'),
    [data.categories]
  );

  const budgetStatuses = useMemo(
    () => computeBudgetStatuses(data.budgets, data.transactions, data.categories, selectedMonth),
    [data.budgets, data.transactions, data.categories, selectedMonth]
  );

  const overallBudget = budgetStatuses.find((b) => b.budget.categoryId === 'OVERALL');
  const categoryBudgets = budgetStatuses.filter((b) => b.budget.categoryId !== 'OVERALL');

  const chartData = categoryBudgets.map((b) => ({
    name: b.categoryName,
    planned: b.budget.amount,
    actual: b.spent,
  }));

  const isDark = data.theme === 'dark';

  const openCreate = () => {
    setEditingId(undefined);
    setCategoryId('OVERALL');
    setAmountStr('');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (id: string, catId: string, amount: number) => {
    setEditingId(id);
    setCategoryId(catId);
    setAmountStr(String(amount));
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountStr.replace(/[^\d]/g, ''));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setErrorMsg('Hạn mức ngân sách phải lớn hơn 0 VNĐ.');
      return;
    }
    upsertBudget({
      id: editingId,
      categoryId,
      month: selectedMonth,
      amount: numeric,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quản lý ngân sách</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Thiết lập hạn mức chi tiêu theo tháng và từng danh mục, nhận cảnh báo từ 80% và khi vượt ngân sách.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Thiết lập ngân sách
          </button>
        </div>
      </div>

      {/* Overall Monthly Budget Card */}
      {overallBudget ? (
        <div
          className={`rounded-xl border p-6 ${
            overallBudget.status === 'exceeded'
              ? 'bg-red-50/60 dark:bg-red-950/20 border-red-200 dark:border-red-900'
              : overallBudget.status === 'warning'
              ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ngân sách tổng {formatMonthVN(selectedMonth)}
                </h2>
                {overallBudget.status === 'exceeded' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4" /> Vượt ngân sách
                  </span>
                ) : overallBudget.status === 'warning' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" /> Cảnh báo (≥ 80%)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Trong giới hạn an toàn
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                Đã chi <span className="font-semibold text-slate-900 dark:text-slate-100">{formatVND(overallBudget.spent)}</span> trên hạn mức{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{formatVND(overallBudget.budget.amount)}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right tabular-nums">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {formatPercent(overallBudget.percentage)}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {overallBudget.remaining >= 0
                    ? `Còn lại ${formatVND(overallBudget.remaining)}`
                    : `Vượt ${formatVND(Math.abs(overallBudget.remaining))}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openEdit(overallBudget.budget.id, 'OVERALL', overallBudget.budget.amount)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                title="Chỉnh sửa ngân sách tổng"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                overallBudget.status === 'exceeded'
                  ? 'bg-red-600'
                  : overallBudget.status === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.min(100, overallBudget.percentage)}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Chưa thiết lập ngân sách tổng cho {formatMonthVN(selectedMonth)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Đặt hạn mức tổng giúp bạn kiểm soát toàn bộ dòng tiền chi tiêu trong tháng.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:text-white dark:border-transparent whitespace-nowrap self-start sm:self-auto"
          >
            Thiết lập ngay
          </button>
        </div>
      )}

      {/* Comparison Chart: Planned vs Actual */}
      {chartData.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
            So sánh ngân sách dự kiến và chi tiêu thực tế
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Đối chiếu mức trần kế hoạch với số tiền đã chi của từng danh mục trong {formatMonthVN(selectedMonth)}
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactVND(Number(v))}
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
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
                <Bar dataKey="planned" name="Ngân sách dự kiến" fill="#1e3a8a" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="actual" name="Chi tiêu thực tế" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Category Budgets Grid */}
      {categoryBudgets.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Chưa có ngân sách theo danh mục nào trong {formatMonthVN(selectedMonth)}.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 text-black border border-pink-400/70 hover:bg-pink-400 dark:bg-pink-600 dark:text-white dark:border-transparent"
          >
            <Plus className="w-4 h-4" />
            Thêm ngân sách danh mục
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {categoryBudgets.map((item) => (
            <div
              key={item.budget.id}
              className={`rounded-xl border p-5 space-y-3 ${
                item.status === 'exceeded'
                  ? 'bg-red-50/40 dark:bg-red-950/20 border-red-200 dark:border-red-900'
                  : item.status === 'warning'
                  ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.categoryName}
                  </h3>
                  <p className="mt-0.5 text-xs">
                    {item.status === 'exceeded' ? (
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        Vượt ngân sách ({formatPercent(item.percentage)})
                      </span>
                    ) : item.status === 'warning' ? (
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        Cảnh báo đã dùng {formatPercent(item.percentage)}
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Trong hạn mức ({formatPercent(item.percentage)})
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item.budget.id, item.budget.categoryId, item.budget.amount)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Chỉnh sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Xóa ngân sách',
                        message: `Bạn có chắc muốn xóa ngân sách cho danh mục "${item.categoryName}"?`,
                        confirmText: 'Xóa ngân sách',
                        danger: true,
                        onConfirm: () => deleteBudget(item.budget.id),
                      })
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    item.status === 'exceeded'
                      ? 'bg-red-600'
                      : item.status === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                  }`}
                  style={{ width: `${Math.min(100, item.percentage)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-600 dark:text-slate-400">
                  Đã tiêu: <strong className="text-slate-900 dark:text-slate-100">{formatVND(item.spent)}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Hạn mức: <strong className="text-slate-900 dark:text-slate-100">{formatVND(item.budget.amount)}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Budget Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {editingId ? 'Cập nhật ngân sách' : `Thiết lập ngân sách (${formatMonthVN(selectedMonth)})`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {errorMsg && (
                <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Hạng mục áp dụng
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={Boolean(editingId)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 disabled:opacity-60"
                >
                  <option value="OVERALL">Ngân sách tổng cả tháng</option>
                  {expenseCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      Danh mục: {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Số tiền hạn mức (VNĐ)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Ví dụ: 5000000"
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Hiển thị: {formatVND(Number(amountStr) || 0)}
                </p>
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                >
                  Lưu ngân sách
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
