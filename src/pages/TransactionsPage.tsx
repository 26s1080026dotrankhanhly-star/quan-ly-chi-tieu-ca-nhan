import { useMemo, useState } from 'react';
import { Edit2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { PaymentMethod, Transaction } from '../types/finance';
import { formatDateVN, formatVND, PAYMENT_METHOD_LABELS } from '../utils/formatters';
import { CategoryIcon } from '../components/CategoryIcon';

export function TransactionsPage() {
  const {
    data,
    openAddTransaction,
    openEditTransaction,
    deleteTransaction,
    requestConfirm,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [periodMode, setPeriodMode] = useState<'all' | 'day' | 'month' | 'year'>('all');
  const [periodValue, setPeriodValue] = useState<string>('');
  const [previewAttachment, setPreviewAttachment] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.transactions]
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
        if (methodFilter !== 'all' && tx.paymentMethod !== methodFilter) return false;

        if (periodMode !== 'all' && periodValue) {
          if (periodMode === 'day' && tx.date !== periodValue) return false;
          if (periodMode === 'month' && !tx.date.startsWith(periodValue)) return false;
          if (periodMode === 'year' && !tx.date.startsWith(periodValue)) return false;
        }

        if (q) {
          const catName = data.categories.find((c) => c.id === tx.categoryId)?.name.toLowerCase() || '';
          const matchTitle = tx.title.toLowerCase().includes(q);
          const matchNote = (tx.note || '').toLowerCase().includes(q);
          const matchCat = catName.includes(q);
          if (!matchTitle && !matchNote && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.transactions, data.categories, searchQuery, typeFilter, categoryFilter, methodFilter, periodMode, periodValue]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    data.transactions.forEach((t) => {
      if (t.date.length >= 4) years.add(t.date.slice(0, 4));
    });
    years.add(String(new Date().getFullYear()));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [data.transactions]);

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMethodFilter('all');
    setPeriodMode('all');
    setPeriodValue('');
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quản lý thu chi</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ghi nhận, tìm kiếm và kiểm soát từng khoản thu nhập và chi tiêu hằng ngày.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openAddTransaction('income')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Thêm thu nhập
          </button>
          <button
            type="button"
            onClick={() => openAddTransaction('expense')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Thêm chi tiêu
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên giao dịch, ghi chú, danh mục..."
              className="w-full pl-10 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | 'income' | 'expense')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="all">Tất cả loại</option>
              <option value="income">Thu nhập</option>
              <option value="expense">Chi tiêu</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="all">Tất cả danh mục</option>
              {data.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.type === 'income' ? 'Thu' : 'Chi'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              <option value="all">Tất cả phương thức</option>
              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((key) => (
                <option key={key} value={key}>
                  {PAYMENT_METHOD_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Lọc thời gian:</span>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'day', label: 'Theo ngày' },
                  { id: 'month', label: 'Theo tháng' },
                  { id: 'year', label: 'Theo năm' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setPeriodMode(m.id);
                    const now = new Date();
                    if (m.id === 'day') setPeriodValue(now.toISOString().slice(0, 10));
                    else if (m.id === 'month') setPeriodValue(now.toISOString().slice(0, 7));
                    else if (m.id === 'year') setPeriodValue(String(now.getFullYear()));
                    else setPeriodValue('');
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    periodMode === m.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {periodMode === 'day' && (
              <input
                type="date"
                value={periodValue}
                onChange={(e) => setPeriodValue(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            )}
            {periodMode === 'month' && (
              <input
                type="month"
                value={periodValue}
                onChange={(e) => setPeriodValue(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            )}
            {periodMode === 'year' && (
              <select
                value={periodValue}
                onChange={(e) => setPeriodValue(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 underline"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Số giao dịch</span>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {filteredTransactions.length}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Tổng thu đã lọc</span>
          <p className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatVND(totals.income)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Tổng chi đã lọc</span>
          <p className="mt-1 text-lg font-bold text-red-600 dark:text-red-400 tabular-nums">
            {formatVND(totals.expense)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Chênh lệch ròng</span>
          <p
            className={`mt-1 text-lg font-bold tabular-nums ${
              totals.net >= 0 ? 'text-slate-900 dark:text-slate-100' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatVND(totals.net)}
          </p>
        </div>
      </div>

      {/* Transactions List */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Không tìm thấy giao dịch nào phù hợp.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Hãy thử thay đổi điều kiện lọc hoặc thêm một giao dịch mới.
            </p>
            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 text-black border border-pink-400/70 hover:bg-pink-400 dark:bg-pink-600 dark:text-white dark:border-transparent"
            >
              <Plus className="w-4 h-4" />
              Thêm giao dịch
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Ngày</th>
                  <th className="py-3 px-4">Giao dịch</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Phương thức & Tài khoản</th>
                  <th className="py-3 px-4 text-right">Số tiền</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredTransactions.map((tx) => {
                  const cat = data.categories.find((c) => c.id === tx.categoryId);
                  const acc = data.accounts.find((a) => a.id === tx.accountId);
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {formatDateVN(tx.date)}
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <p className="font-medium text-slate-900 dark:text-slate-100">{tx.title}</p>
                        {tx.note && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {tx.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <span
                            className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: `${cat?.color || '#64748b'}1a`,
                              color: cat?.color || '#64748b',
                            }}
                          >
                            <CategoryIcon name={cat?.icon || 'Package'} className="w-3.5 h-3.5" />
                          </span>
                          <span>{cat?.name || 'Khác'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {PAYMENT_METHOD_LABELS[tx.paymentMethod]} · {acc?.name || 'Mặc định'}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatVND(tx.amount)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {tx.attachmentDataUrl && (
                            <button
                              type="button"
                              onClick={() => setPreviewAttachment(tx)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                              title="Xem hóa đơn đính kèm"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditTransaction(tx)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Chỉnh sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: 'Xóa giao dịch',
                                message: `Bạn có chắc muốn xóa giao dịch "${tx.title}" (${formatVND(tx.amount)})?`,
                                confirmText: 'Xóa giao dịch',
                                danger: true,
                                onConfirm: () => deleteTransaction(tx.id),
                              })
                            }
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                Chứng từ: {previewAttachment.attachmentName}
              </p>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col items-center">
              {previewAttachment.attachmentDataUrl?.startsWith('data:image/') ? (
                <img
                  src={previewAttachment.attachmentDataUrl}
                  alt={previewAttachment.attachmentName}
                  className="max-h-[65vh] rounded-lg object-contain border border-slate-200 dark:border-slate-800"
                />
              ) : (
                <a
                  href={previewAttachment.attachmentDataUrl}
                  download={previewAttachment.attachmentName}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 text-black border border-pink-400/70 hover:bg-pink-400 dark:bg-pink-600 dark:text-white dark:border-transparent"
                >
                  Tải xuống tệp {previewAttachment.attachmentName}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
