import React, { useEffect, useState } from 'react';
import { FileImage, Trash2, Upload, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { PaymentMethod, TransactionType } from '../types/finance';
import { formatVND, getTodayISO, PAYMENT_METHOD_LABELS } from '../utils/formatters';

export function TransactionModal() {
  const {
    data,
    transactionModalOpen,
    editingTransaction,
    defaultModalType,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
    showToast,
  } = useFinance();

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank');
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!transactionModalOpen) return;
    setErrorMsg('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmountStr(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setAccountId(editingTransaction.accountId);
      setPaymentMethod(editingTransaction.paymentMethod);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note || '');
      setAttachmentName(editingTransaction.attachmentName);
      setAttachmentDataUrl(editingTransaction.attachmentDataUrl);
    } else {
      const initType = defaultModalType;
      setType(initType);
      setTitle('');
      setAmountStr('');
      const firstCat = data.categories.find((c) => c.type === initType);
      setCategoryId(firstCat?.id || '');
      const firstAcc = data.accounts[0];
      setAccountId(firstAcc?.id || '');
      setPaymentMethod((firstAcc?.type as PaymentMethod) || 'bank');
      setDate(getTodayISO());
      setNote('');
      setAttachmentName(undefined);
      setAttachmentDataUrl(undefined);
    }
  }, [transactionModalOpen, editingTransaction, defaultModalType, data.categories, data.accounts]);

  if (!transactionModalOpen) return null;

  const filteredCategories = data.categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matching = data.categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id || '');
    }
  };

  const handleAccountChange = (nextAccId: string) => {
    setAccountId(nextAccId);
    const acc = data.accounts.find((a) => a.id === nextAccId);
    if (acc) {
      setPaymentMethod(acc.type);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast({
        type: 'warning',
        title: 'Tệp đính kèm quá lớn',
        description: 'Vui lòng chọn tệp hóa đơn dưới 2MB.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAttachmentName(file.name);
      setAttachmentDataUrl(typeof reader.result === 'string' ? reader.result : undefined);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amountStr.replace(/[^\d]/g, ''));

    if (!trimmedTitle) {
      setErrorMsg('Vui lòng nhập tên giao dịch.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Số tiền phải lớn hơn 0 VNĐ.');
      return;
    }
    if (!categoryId) {
      setErrorMsg('Vui lòng chọn danh mục.');
      return;
    }
    if (!date) {
      setErrorMsg('Vui lòng chọn ngày giao dịch.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      amount: numericAmount,
      type,
      categoryId,
      accountId: accountId || data.accounts[0]?.id || 'acc_cash',
      paymentMethod,
      date,
      note: note.trim(),
      attachmentName,
      attachmentDataUrl,
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }
    closeTransactionModal();
  };

  const parsedPreview = Number(amountStr.replace(/[^\d]/g, '')) || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {editingTransaction ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}
          </h2>
          <button
            type="button"
            onClick={closeTransactionModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Loại giao dịch */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                type === 'expense'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                type === 'income'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Thu nhập
            </button>
          </div>

          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tên giao dịch <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'income' ? 'Ví dụ: Lương tháng 12' : 'Ví dụ: Đi siêu thị cuối tuần'}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Số tiền (VNĐ) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="0"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Hiển thị: <span className="font-medium text-slate-700 dark:text-slate-200">{formatVND(parsedPreview)}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Ngày giao dịch <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Danh mục <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tài khoản nguồn tiền
              </label>
              <select
                value={accountId}
                onChange={(e) => handleAccountChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
              >
                {data.accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Phương thức thanh toán
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600"
            >
              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                <option key={method} value={method}>
                  {PAYMENT_METHOD_LABELS[method]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Ghi chú
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Thêm mô tả chi tiết cho giao dịch này..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Hóa đơn hoặc hình ảnh đính kèm (tùy chọn)
            </label>
            {attachmentName ? (
              <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                <div className="flex items-center gap-2.5 min-w-0">
                  {attachmentDataUrl?.startsWith('data:image/') ? (
                    <img
                      src={attachmentDataUrl}
                      alt={attachmentName}
                      className="w-10 h-10 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <FileImage className="w-5 h-5 text-slate-500 shrink-0" />
                  )}
                  <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{attachmentName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentName(undefined);
                    setAttachmentDataUrl(undefined);
                  }}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 transition-colors"
                  aria-label="Gỡ tệp đính kèm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-600 dark:hover:border-emerald-500 cursor-pointer text-sm text-slate-600 dark:text-slate-400 transition-colors">
                <Upload className="w-4 h-4" />
                <span>Tải lên ảnh chụp hóa đơn hoặc chứng từ (tối đa 2MB)</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={closeTransactionModal}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors"
            >
              {editingTransaction ? 'Lưu thay đổi' : 'Lưu giao dịch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
