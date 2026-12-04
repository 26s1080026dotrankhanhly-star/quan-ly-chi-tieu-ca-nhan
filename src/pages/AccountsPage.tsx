import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Banknote, Edit2, Landmark, PiggyBank, Plus, Smartphone, Trash2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { Account, AccountType } from '../types/finance';
import { computeAccountBalances } from '../utils/calculations';
import { ACCOUNT_TYPE_LABELS, formatDateVN, formatVND, getTodayISO } from '../utils/formatters';

const ACCOUNT_ICONS: Record<AccountType, React.ComponentType<{ className?: string }>> = {
  cash: Banknote,
  bank: Landmark,
  ewallet: Smartphone,
  savings: PiggyBank,
};

export function AccountsPage() {
  const {
    data,
    addAccount,
    updateAccount,
    deleteAccount,
    transferBetweenAccounts,
    requestConfirm,
  } = useFinance();

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<AccountType>('bank');
  const [accInitial, setAccInitial] = useState('');
  const [accInstitution, setAccInstitution] = useState('');
  const [accNote, setAccNote] = useState('');
  const [accError, setAccError] = useState('');

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDate, setTransferDate] = useState(getTodayISO());
  const [transferNote, setTransferNote] = useState('');
  const [transferError, setTransferError] = useState('');

  const balances = useMemo(
    () => computeAccountBalances(data.accounts, data.transactions, data.transfers),
    [data.accounts, data.transactions, data.transfers]
  );

  const totalAssets = useMemo(
    () => Object.values(balances).reduce((sum, v) => sum + v, 0),
    [balances]
  );

  const openCreateAccount = () => {
    setEditingAccount(null);
    setAccName('');
    setAccType('bank');
    setAccInitial('0');
    setAccInstitution('');
    setAccNote('');
    setAccError('');
    setAccountModalOpen(true);
  };

  const openEditAccount = (acc: Account) => {
    setEditingAccount(acc);
    setAccName(acc.name);
    setAccType(acc.type);
    setAccInitial(String(acc.initialBalance));
    setAccInstitution(acc.institution || '');
    setAccNote(acc.note || '');
    setAccError('');
    setAccountModalOpen(true);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) {
      setAccError('Vui lòng nhập tên tài khoản.');
      return;
    }
    const initial = Number(accInitial.replace(/[^\d-]/g, '')) || 0;
    const colorMap: Record<AccountType, string> = {
      cash: '#059669',
      bank: '#1e3a8a',
      ewallet: '#be185d',
      savings: '#0f766e',
    };

    if (editingAccount) {
      updateAccount(editingAccount.id, {
        name: accName.trim(),
        type: accType,
        initialBalance: initial,
        institution: accInstitution.trim(),
        note: accNote.trim(),
        color: colorMap[accType],
      });
    } else {
      addAccount({
        name: accName.trim(),
        type: accType,
        initialBalance: initial,
        institution: accInstitution.trim(),
        note: accNote.trim(),
        color: colorMap[accType],
      });
    }
    setAccountModalOpen(false);
  };

  const openTransfer = () => {
    setFromId(data.accounts[0]?.id || '');
    setToId(data.accounts[1]?.id || data.accounts[0]?.id || '');
    setTransferAmount('');
    setTransferDate(getTodayISO());
    setTransferNote('');
    setTransferError('');
    setTransferModalOpen(true);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(transferAmount.replace(/[^\d]/g, ''));
    if (!fromId || !toId || fromId === toId) {
      setTransferError('Vui lòng chọn hai tài khoản nguồn và đích khác nhau.');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setTransferError('Số tiền chuyển phải lớn hơn 0 VNĐ.');
      return;
    }
    transferBetweenAccounts({
      fromAccountId: fromId,
      toAccountId: toId,
      amount: amt,
      date: transferDate,
      note: transferNote.trim() || 'Chuyển tiền nội bộ',
    });
    setTransferModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quản lý tài khoản & Nguồn tiền</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Theo dõi số dư tiền mặt, ngân hàng, ví điện tử, quỹ tiết kiệm và chuyển tiền giữa các nguồn.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openTransfer}
            disabled={data.accounts.length < 2}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Chuyển tiền
          </button>
          <button
            type="button"
            onClick={openCreateAccount}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Thêm tài khoản
          </button>
        </div>
      </div>

      {/* Total Assets Hero Strip */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border-2 border-[#0B1F3A] dark:border-slate-700 p-6 text-black dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Tổng tài sản tiền mặt trên tất cả tài khoản</span>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-black dark:text-white tabular-nums">{formatVND(totalAssets)}</p>
        </div>
        <div className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
          Đang quản lý <span className="font-semibold text-black dark:text-white">{data.accounts.length}</span> nguồn tiền ·{' '}
          <span className="font-semibold text-black dark:text-white">{data.transfers.length}</span> giao dịch chuyển khoản
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {data.accounts.map((acc) => {
          const Icon = ACCOUNT_ICONS[acc.type];
          const balance = balances[acc.id] ?? acc.initialBalance;

          return (
            <div
              key={acc.id}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${acc.color}1a`, color: acc.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {acc.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {ACCOUNT_TYPE_LABELS[acc.type]}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditAccount(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Chỉnh sửa tài khoản"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {data.accounts.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Xóa tài khoản',
                          message: `Bạn có chắc muốn xóa tài khoản "${acc.name}"? Các giao dịch liên quan sẽ được chuyển sang tài khoản khác.`,
                          confirmText: 'Xóa tài khoản',
                          danger: true,
                          onConfirm: () => deleteAccount(acc.id),
                        })
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Xóa tài khoản"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Số dư hiện tại</span>
                <p
                  className={`mt-1 text-xl font-bold tabular-nums ${
                    balance >= 0 ? 'text-slate-900 dark:text-slate-100' : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {formatVND(balance)}
                </p>
                {(acc.institution || acc.note) && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                    {[acc.institution, acc.note].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transfer History */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Lịch sử chuyển tiền giữa các tài khoản
          </h2>
        </div>

        {data.transfers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Chưa có giao dịch chuyển tiền nội bộ nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Ngày</th>
                  <th className="py-3 px-4">Từ tài khoản</th>
                  <th className="py-3 px-4">Đến tài khoản</th>
                  <th className="py-3 px-4">Ghi chú</th>
                  <th className="py-3 px-4 text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {data.transfers.map((tr) => {
                  const fromAcc = data.accounts.find((a) => a.id === tr.fromAccountId);
                  const toAcc = data.accounts.find((a) => a.id === tr.toAccountId);
                  return (
                    <tr key={tr.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatDateVN(tr.date)}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {fromAcc?.name || 'Tài khoản đã xóa'}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                        {toAcc?.name || 'Tài khoản đã xóa'}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{tr.note}</td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {formatVND(tr.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Account Modal */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {editingAccount ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
              </h2>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAccount} className="p-5 space-y-4">
              {accError && (
                <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {accError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tên tài khoản
                </label>
                <input
                  type="text"
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="Ví dụ: Ngân hàng BIDV, Ví ZaloPay..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Loại tài khoản
                  </label>
                  <select
                    value={accType}
                    onChange={(e) => setAccType(e.target.value as AccountType)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((t) => (
                      <option key={t} value={t}>
                        {ACCOUNT_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Số dư ban đầu (VNĐ)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={accInitial}
                    onChange={(e) => setAccInitial(e.target.value.replace(/[^\d]/g, ''))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Đơn vị phát hành (tùy chọn)
                </label>
                <input
                  type="text"
                  value={accInstitution}
                  onChange={(e) => setAccInstitution(e.target.value)}
                  placeholder="Ví dụ: Vietcombank, MoMo..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ghi chú
                </label>
                <input
                  type="text"
                  value={accNote}
                  onChange={(e) => setAccNote(e.target.value)}
                  placeholder="Mục đích sử dụng của tài khoản..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                >
                  {editingAccount ? 'Lưu cập nhật' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {transferModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Chuyển tiền giữa các tài khoản
              </h2>
              <button
                type="button"
                onClick={() => setTransferModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleTransfer} className="p-5 space-y-4">
              {transferError && (
                <div className="px-3 py-2 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {transferError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Từ tài khoản nguồn
                </label>
                <select
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {data.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatVND(balances[acc.id] ?? acc.initialBalance)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Đến tài khoản đích
                </label>
                <select
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                >
                  {data.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatVND(balances[acc.id] ?? acc.initialBalance)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Số tiền (VNĐ)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="0"
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Ngày thực hiện
                  </label>
                  <input
                    type="date"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ghi chú chuyển tiền
                </label>
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="Ví dụ: Nạp ví điện tử tháng này"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTransferModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent"
                >
                  Xác nhận chuyển
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
