import React, { useRef, useState } from 'react';
import {
  Bell,
  Database,
  Download,
  Lock,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { exportReportExcel, exportTransactionsCSV } from '../utils/exports';
import { getCurrentMonthKey } from '../utils/formatters';

export function SettingsPage() {
  const {
    data,
    setTheme,
    updateProfile,
    clearSampleData,
    restoreSampleData,
    resetAllData,
    importBackupData,
    requestConfirm,
    showToast,
  } = useFinance();

  const [fullName, setFullName] = useState(data.profile.fullName);
  const [email, setEmail] = useState(data.profile.email);
  const [phone, setPhone] = useState(data.profile.phone);
  const [jobTitle, setJobTitle] = useState(data.profile.jobTitle);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast({ type: 'error', title: 'Vui lòng nhập họ và tên' });
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      jobTitle: jobTitle.trim(),
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast({ type: 'error', title: 'Vui lòng điền đầy đủ thông tin mật khẩu' });
      return;
    }
    if (newPassword.length < 6) {
      showToast({ type: 'error', title: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ type: 'error', title: 'Mật khẩu xác nhận không khớp' });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast({ type: 'success', title: 'Đã cập nhật mật khẩu bảo vệ thành công' });
  };

  const handleBackupJson = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sao-luu-tai-chinh-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({ type: 'success', title: 'Đã tải xuống tệp sao lưu dữ liệu (.json)' });
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importBackupData(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Cài đặt hệ thống</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Quản lý hồ sơ cá nhân, bảo mật, giao diện sáng/tối, thông báo và sao lưu dữ liệu.
        </p>
      </div>

      {/* Personal Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
          <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Thông tin cá nhân</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {!avatarError && data.profile.avatarUrl ? (
            <img
              src={data.profile.avatarUrl}
              alt={data.profile.fullName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-pink-200 dark:bg-emerald-700 text-black dark:text-white font-bold text-lg flex items-center justify-center shrink-0">
              {fullName.trim().slice(0, 2).toUpperCase() || 'TC'}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{fullName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Đơn vị tiền tệ mặc định: VNĐ (₫) · Định dạng ngày: DD/MM/YYYY
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Họ và tên
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Email liên hệ
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Số điện thoại
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Nghề nghiệp / Vai trò
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Tiền tệ mặc định
            </label>
            <input
              type="text"
              readOnly
              value="VND (₫ - Việt Nam Đồng)"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Định dạng ngày tháng
            </label>
            <input
              type="text"
              readOnly
              value="DD/MM/YYYY"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors"
          >
            <Save className="w-4 h-4" />
            Lưu thông tin cá nhân
          </button>
        </div>
      </form>

      {/* Theme & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
            {data.theme === 'dark' ? (
              <Moon className="w-5 h-5 text-emerald-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-600" />
            )}
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Chế độ giao diện</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                data.theme === 'light'
                  ? 'border-emerald-600 bg-emerald-50/60 text-slate-900'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="w-5 h-5 mb-2 text-amber-600" />
              <p className="text-sm font-semibold">Chế độ Sáng</p>
              <p className="text-xs opacity-80 mt-0.5">Nền trắng & xám nhạt thanh lịch</p>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                data.theme === 'dark'
                  ? 'border-emerald-500 bg-emerald-950/40 text-slate-100'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="w-5 h-5 mb-2 text-emerald-400" />
              <p className="text-sm font-semibold">Chế độ Tối</p>
              <p className="text-xs opacity-80 mt-0.5">Nền xanh navy dịu mắt ban đêm</p>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
            <Bell className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Cài đặt thông báo</h2>
          </div>

          <div className="space-y-3 text-sm">
            {[
              { key: 'budgetAlert80' as const, label: 'Cảnh báo khi sử dụng đạt 80% ngân sách' },
              { key: 'budgetExceeded' as const, label: 'Cảnh báo khẩn khi chi tiêu vượt ngân sách' },
              { key: 'savingsReminder' as const, label: 'Nhắc nhở đóng góp mục tiêu tiết kiệm hàng tháng' },
              { key: 'weeklySummary' as const, label: 'Tổng hợp báo cáo thu chi định kỳ hàng tuần' },
            ].map((item) => {
              const checked = data.profile.notifications[item.key];
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 cursor-pointer py-1"
                >
                  <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      updateProfile({
                        notifications: {
                          ...data.profile.notifications,
                          [item.key]: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Password Change */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
          <Lock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Thay đổi mật khẩu</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Mật khẩu hiện tại
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Mật khẩu mới
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Ít nhất 6 ký tự"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Xác nhận mật khẩu mới
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white dark:border-transparent transition-colors"
          >
            Cập nhật mật khẩu
          </button>
        </div>
      </form>

      {/* Backup, Restore, Export & Sample Data */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
          <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Sao lưu, Khôi phục & Xuất dữ liệu
          </h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleBackupJson}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Sao lưu dữ liệu (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Khôi phục dữ liệu (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleRestoreFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              exportReportExcel(
                data.transactions,
                data.categories,
                data.budgets,
                data.savingsGoals,
                data.accounts,
                getCurrentMonthKey()
              );
              showToast({ type: 'success', title: 'Đã xuất dữ liệu ra tệp Excel' });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" />
            Xuất Excel (.xlsx)
          </button>

          <button
            type="button"
            onClick={() => {
              exportTransactionsCSV(data.transactions, data.categories, data.accounts);
              showToast({ type: 'success', title: 'Đã xuất dữ liệu ra tệp CSV' });
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" />
            Xuất CSV (.csv)
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={restoreSampleData}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-4 h-4" />
            Nạp lại dữ liệu mẫu trải nghiệm
          </button>

          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Xóa dữ liệu mẫu',
                message: 'Chỉ xóa các giao dịch, ngân sách và mục tiêu mẫu; dữ liệu cá nhân của bạn được giữ nguyên.',
                confirmText: 'Xóa dữ liệu mẫu',
                danger: true,
                onConfirm: clearSampleData,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
          >
            <Trash2 className="w-4 h-4" />
            Xóa dữ liệu mẫu
          </button>

          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Xóa toàn bộ dữ liệu giao dịch',
                message: 'Thao tác này sẽ xóa toàn bộ giao dịch, ngân sách, mục tiêu tiết kiệm và chuyển tiền để bắt đầu mới hoàn toàn. Bạn có chắc chắn?',
                confirmText: 'Đặt lại dữ liệu',
                danger: true,
                onConfirm: resetAllData,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            <Trash2 className="w-4 h-4" />
            Đặt lại toàn bộ dữ liệu
          </button>
        </div>
      </div>
    </div>
  );
}
