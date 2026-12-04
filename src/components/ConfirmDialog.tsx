import { AlertTriangle, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export function ConfirmDialog() {
  const { confirmState, closeConfirm } = useFinance();

  if (!confirmState) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2.5 rounded-lg shrink-0 ${
                confirmState.danger
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400'
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {confirmState.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {confirmState.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeConfirm}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={() => {
              confirmState.onConfirm();
              closeConfirm();
            }}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
              confirmState.danger
                ? 'bg-red-200 hover:bg-red-300 text-black border border-red-400/70 dark:bg-red-600 dark:hover:bg-red-700 dark:text-white dark:border-transparent'
                : 'bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:text-white dark:border-transparent'
            }`}
          >
            {confirmState.confirmText || 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
}
