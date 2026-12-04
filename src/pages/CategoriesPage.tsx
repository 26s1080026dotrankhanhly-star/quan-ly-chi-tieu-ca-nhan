import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { Category, TransactionType } from '../types/finance';
import { formatVND } from '../utils/formatters';
import { CategoryIcon } from '../components/CategoryIcon';

const COLOR_PRESETS = [
  '#059669',
  '#1e3a8a',
  '#ea580c',
  '#dc2626',
  '#0284c7',
  '#0f766e',
  '#7c3aed',
  '#d97706',
  '#e11d48',
  '#475569',
];

const ICON_PRESETS = [
  'Utensils',
  'ShoppingBag',
  'Home',
  'Zap',
  'Car',
  'GraduationCap',
  'HeartPulse',
  'Film',
  'Plane',
  'Receipt',
  'Users',
  'Briefcase',
  'Award',
  'Store',
  'TrendingUp',
  'Laptop',
  'Package',
];

export function CategoriesPage() {
  const { data, addCategory, updateCategory, deleteCategory, requestConfirm } = useFinance();
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [color, setColor] = useState(COLOR_PRESETS[0]);
  const [icon, setIcon] = useState(ICON_PRESETS[0]);
  const [errorMsg, setErrorMsg] = useState('');

  const categoryStats = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const tx of data.transactions) {
      const cur = map.get(tx.categoryId) || { count: 0, total: 0 };
      cur.count += 1;
      cur.total += tx.amount;
      map.set(tx.categoryId, cur);
    }
    return map;
  }, [data.transactions]);

  const visibleCategories = data.categories.filter((c) => c.type === activeTab);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setType(activeTab);
    setColor(COLOR_PRESETS[0]);
    setIcon(activeTab === 'income' ? 'Briefcase' : 'Utensils');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng nhập tên danh mục.');
      return;
    }
    const duplicate = data.categories.some(
      (c) =>
        c.type === type &&
        c.name.toLowerCase() === trimmed.toLowerCase() &&
        c.id !== editing?.id
    );
    if (duplicate) {
      setErrorMsg('Danh mục này đã tồn tại.');
      return;
    }

    if (editing) {
      updateCategory(editing.id, { name: trimmed, type, color, icon });
    } else {
      addCategory({ name: trimmed, type, color, icon, isDefault: false });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quản lý danh mục</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Tùy chỉnh các danh mục thu nhập và chi tiêu phù hợp với thói quen tài chính của bạn.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Thêm danh mục
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('expense')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'expense'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Danh mục chi tiêu ({data.categories.filter((c) => c.type === 'expense').length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('income')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'income'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Danh mục thu nhập ({data.categories.filter((c) => c.type === 'income').length})
        </button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {visibleCategories.map((cat) => {
          const stat = categoryStats.get(cat.id) || { count: 0, total: 0 };
          const isProtectedFallback = cat.id === 'cat_inc_other' || cat.id === 'cat_exp_other';

          return (
            <div
              key={cat.id}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${cat.color}1a`, color: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cat.type === 'income' ? 'Thu nhập' : 'Chi tiêu'} · {stat.count} giao dịch
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Chỉnh sửa danh mục"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {!isProtectedFallback && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Xóa danh mục',
                          message: `Các giao dịch thuộc danh mục "${cat.name}" sẽ được chuyển sang mục "Khác". Bạn có chắc chắn muốn xóa?`,
                          confirmText: 'Xóa danh mục',
                          danger: true,
                          onConfirm: () => deleteCategory(cat.id),
                        })
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      title="Xóa danh mục"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Tổng phát sinh</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatVND(stat.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {editing ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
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
                  Tên danh mục
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Cà phê, Bảo hiểm, Freelance..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Loại danh mục
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setType('expense')}
                    className={`py-1.5 text-sm font-medium rounded-md ${
                      type === 'expense'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Chi tiêu
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('income')}
                    className={`py-1.5 text-sm font-medium rounded-md ${
                      type === 'income'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Thu nhập
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Màu sắc nhận diện
                </label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-lg transition-transform ${
                        color === c ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white scale-105' : ''
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Chọn màu ${c}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Biểu tượng
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-36 overflow-y-auto p-1">
                  {ICON_PRESETS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`h-9 rounded-lg flex items-center justify-center border transition-colors ${
                        icon === ic
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CategoryIcon name={ic} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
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
                  {editing ? 'Lưu cập nhật' : 'Tạo danh mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
