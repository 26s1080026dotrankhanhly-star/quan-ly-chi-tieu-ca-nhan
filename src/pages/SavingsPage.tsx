import React, { useMemo, useState } from 'react';
import { Calendar, Edit2, History, PiggyBank, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { SavingsGoal } from '../types/finance';
import { formatDateVN, formatPercent, formatVND, getTodayISO } from '../utils/formatters';

const GOAL_CATEGORIES: SavingsGoal['category'][] = [
  'Mua xe',
  'Mua nhà',
  'Du lịch',
  'Quỹ dự phòng',
  'Học tập',
  'Mục tiêu cá nhân',
];

export function SavingsPage() {
  const {
    data,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    contributeToGoal,
    requestConfirm,
  } = useFinance();

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SavingsGoal['category']>('Quỹ dự phòng');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [note, setNote] = useState('');
  const [goalError, setGoalError] = useState('');

  const [contributeGoal, setContributeGoal] = useState<SavingsGoal | null>(null);
  const [contribAmount, setContribAmount] = useState('');
  const [contribDate, setContribDate] = useState(getTodayISO());
  const [contribAccountId, setContribAccountId] = useState('');
  const [contribNote, setContribNote] = useState('');
  const [contribError, setContribError] = useState('');

  const [historyGoal, setHistoryGoal] = useState<SavingsGoal | null>(null);

  const summary = useMemo(() => {
    const totalTarget = data.savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
    const totalCurrent = data.savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
    const avgPct = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;
    return { totalTarget, totalCurrent, avgPct };
  }, [data.savingsGoals]);

  const openCreate = () => {
    setEditingGoal(null);
    setName('');
    setCategory('Quỹ dự phòng');
    setTargetAmount('');
    setCurrentAmount('0');
    const nextYear = new Date();
    nextYear.setMonth(nextYear.getMonth() + 6);
    setDeadline(nextYear.toISOString().slice(0, 10));
    setNote('');
    setGoalError('');
    setGoalModalOpen(true);
  };

  const openEdit = (g: SavingsGoal) => {
    setEditingGoal(g);
    setName(g.name);
    setCategory(g.category);
    setTargetAmount(String(g.targetAmount));
    setCurrentAmount(String(g.currentAmount));
    setDeadline(g.deadline);
    setNote(g.note || '');
    setGoalError('');
    setGoalModalOpen(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(targetAmount.replace(/[^\d]/g, ''));
    const current = Number(currentAmount.replace(/[^\d]/g, '')) || 0;
    if (!name.trim()) {
      setGoalError('Vui lòng nhập tên mục tiêu.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setGoalError('Số tiền cần đạt phải lớn hơn 0 VNĐ.');
      return;
    }
    if (!deadline) {
      setGoalError('Vui lòng chọn thời hạn hoàn thành.');
      return;
    }

    if (editingGoal) {
      updateSavingsGoal(editingGoal.id, {
        name: name.trim(),
        category,
        targetAmount: target,
        currentAmount: current,
        deadline,
        note: note.trim(),
      });
    } else {
      addSavingsGoal({
        name: name.trim(),
        category,
        targetAmount: target,
        currentAmount: current,
        deadline,
        note: note.trim(),
      });
    }
    setGoalModalOpen(false);
  };

  const openContribute = (g: SavingsGoal) => {
    setContributeGoal(g);
    setContribAmount('');
    setContribDate(getTodayISO());
    setContribAccountId(data.accounts.find((a) => a.type === 'bank')?.id || data.accounts[0]?.id || '');
    setContribNote('');
    setContribError('');
  };

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributeGoal) return;
    const amt = Number(contribAmount.replace(/[^\d]/g, ''));
    if (!Number.isFinite(amt) || amt <= 0) {
      setContribError('Số tiền đóng góp phải lớn hơn 0 VNĐ.');
      return;
    }
    contributeToGoal(contributeGoal.id, {
      amount: amt,
      date: contribDate,
      accountId: contribAccountId,
      note: contribNote.trim() || 'Đóng góp tiết kiệm',
    });
    setContributeGoal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quản lý mục tiêu tiết kiệm</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Xây dựng kế hoạch tích lũy cho mua xe, mua nhà, du lịch, học tập và quỹ dự phòng cá nhân.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tạo mục tiêu mới
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng tiền đã tích lũy</span>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatVND(summary.totalCurrent)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng mục tiêu cần đạt</span>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatVND(summary.totalTarget)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tiến độ hoàn thành chung</span>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatPercent(summary.avgPct)}
          </p>
        </div>
      </div>

      {/* Goals Grid */}
      {data.savingsGoals.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center">
          <PiggyBank className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
            Bạn chưa có mục tiêu tiết kiệm nào.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 text-black border border-pink-400/70 hover:bg-pink-400 dark:bg-pink-600 dark:text-white dark:border-transparent"
          >
            <Plus className="w-4 h-4" />
            Tạo mục tiêu đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data.savingsGoals.map((goal) => {
            const pct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const completed = pct >= 100;

            return (
              <div
                key={goal.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {goal.category} · Thời hạn {formatDateVN(goal.deadline)}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                      {goal.name}
                    </h3>
                    {goal.note && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{goal.note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(goal)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Chỉnh sửa"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Xóa mục tiêu tiết kiệm',
                          message: `Bạn có chắc muốn xóa mục tiêu "${goal.name}"?`,
                          confirmText: 'Xóa mục tiêu',
                          danger: true,
                          onConfirm: () => deleteSavingsGoal(goal.id),
                        })
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-end justify-between text-xs mb-2 tabular-nums">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Hiện có: </span>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {formatVND(goal.currentAmount)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400"> / {formatVND(goal.targetAmount)}</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {formatPercent(pct)}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        completed ? 'bg-emerald-600' : 'bg-slate-900 dark:bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {completed ? 'Đã hoàn thành mục tiêu' : `Cần thêm ${formatVND(remaining)}`}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHistoryGoal(goal)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <History className="w-3.5 h-3.5" />
                      Lịch sử ({goal.contributions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => openContribute(goal)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Nạp tiền
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Add/Edit Modal */}
      {goalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {editingGoal ? 'Cập nhật mục tiêu' : 'Tạo mục tiêu tiết kiệm'}
              </h2>
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGoal} className="p-5 space-y-4">
              {goalError && (
                <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {goalError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tên mục tiêu
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Quỹ mua xe, Quỹ dự phòng 6 tháng..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Nhóm mục tiêu
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SavingsGoal['category'])}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Thời hạn hoàn thành
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Số tiền cần đạt (VNĐ)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value.replace(/[^\d]/g, ''))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Số tiền hiện có (VNĐ)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value.replace(/[^\d]/g, ''))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ghi chú
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Kế hoạch thực hiện mục tiêu..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setGoalModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                >
                  Lưu mục tiêu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                Nạp tiền vào: {contributeGoal.name}
              </h2>
              <button
                type="button"
                onClick={() => setContributeGoal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleContribute} className="p-5 space-y-4">
              {contribError && (
                <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {contribError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Số tiền đóng góp (VNĐ)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={contribAmount}
                  onChange={(e) => setContribAmount(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="Ví dụ: 2000000"
                  className="w-full px-3.5 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Nguồn tiền
                  </label>
                  <select
                    value={contribAccountId}
                    onChange={(e) => setContribAccountId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {data.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Ngày đóng góp
                  </label>
                  <input
                    type="date"
                    value={contribDate}
                    onChange={(e) => setContribDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ghi chú
                </label>
                <input
                  type="text"
                  value={contribNote}
                  onChange={(e) => setContribNote(e.target.value)}
                  placeholder="Ví dụ: Trích lương tháng 12"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setContributeGoal(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                >
                  Xác nhận nạp tiền
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribution History Modal */}
      {historyGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Lịch sử đóng góp: {historyGoal.name}
              </h2>
              <button
                type="button"
                onClick={() => setHistoryGoal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {historyGoal.contributions.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Chưa có lần đóng góp nào được ghi nhận.
                </div>
              ) : (
                historyGoal.contributions.map((c) => {
                  const acc = data.accounts.find((a) => a.id === c.accountId);
                  return (
                    <div key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {c.note || 'Đóng góp tiết kiệm'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDateVN(c.date)} · Từ {acc?.name || 'Tài khoản'}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        +{formatVND(c.amount)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
