import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Bot,
  CreditCard,
  FolderKanban,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  PiggyBank,
  Plus,
  Settings,
  Sun,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { NavTab } from './types/finance';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';
import { TransactionModal } from './components/TransactionModal';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { SavingsPage } from './pages/SavingsPage';
import { ReportsPage } from './pages/ReportsPage';
import { AccountsPage } from './pages/AccountsPage';
import { HistoryPage } from './pages/HistoryPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { SettingsPage } from './pages/SettingsPage';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'transactions', label: 'Quản lý thu chi', icon: ArrowLeftRight },
  { id: 'categories', label: 'Danh mục', icon: FolderKanban },
  { id: 'budgets', label: 'Ngân sách', icon: Target },
  { id: 'savings', label: 'Tiết kiệm', icon: PiggyBank },
  { id: 'reports', label: 'Báo cáo & Phân tích', icon: BarChart3 },
  { id: 'accounts', label: 'Tài khoản', icon: CreditCard },
  { id: 'history', label: 'Lịch sử giao dịch', icon: History },
  { id: 'ai', label: 'Trợ lý AI tài chính', icon: Bot },
  { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings },
];

function AppShell() {
  const { data, toggleTheme, openAddTransaction } = useFinance();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleSelectTab} />;
      case 'transactions':
        return <TransactionsPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'budgets':
        return <BudgetsPage />;
      case 'savings':
        return <SavingsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'accounts':
        return <AccountsPage />;
      case 'history':
        return <HistoryPage />;
      case 'ai':
        return <AiAssistantPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FCE7F3] dark:bg-[#070E1C] text-black dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#FFF5FA] dark:bg-[#09172B] text-black dark:text-slate-100 border-r border-pink-200/90 dark:border-[#173258]">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-pink-200/80 dark:border-[#173258]">
          <div className="w-9 h-9 rounded-xl bg-pink-300 dark:bg-pink-600 text-black dark:text-white flex items-center justify-center shrink-0 shadow-sm">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold tracking-tight leading-tight text-black dark:text-white">
            QUẢN LÝ TÀI CHÍNH CÁ NHÂN
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap ${
                  active
                    ? 'bg-pink-300/85 text-black font-semibold dark:bg-pink-600 dark:text-white shadow-sm'
                    : 'text-black/80 hover:bg-pink-100/80 hover:text-black dark:text-slate-300 dark:hover:bg-[#132D52] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-pink-200/80 dark:border-[#173258] flex items-center gap-3">
          <img
            src={data.profile.avatarUrl}
            alt={data.profile.fullName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-xl object-cover border border-pink-300 dark:border-[#244574] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-black dark:text-white truncate">{data.profile.fullName}</p>
            <p className="text-[11px] text-slate-700 dark:text-pink-200/80 truncate">{data.profile.jobTitle}</p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#061224]/70 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-[#FFF5FA] dark:bg-[#0B1F3A] text-black dark:text-slate-100 flex flex-col h-full border-r border-pink-200 dark:border-[#173258]">
            <div className="h-16 px-5 flex items-center justify-between border-b border-pink-200/80 dark:border-[#173258]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-pink-300 dark:bg-pink-600 text-black dark:text-white flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-black dark:text-white">QUẢN LÝ TÀI CHÍNH</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-black dark:text-slate-300 hover:bg-pink-100 dark:hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors text-left min-h-[44px] ${
                      active
                        ? 'bg-pink-300/85 text-black font-semibold dark:bg-pink-600 dark:text-white'
                        : 'text-black/80 hover:bg-pink-100/80 hover:text-black dark:text-slate-300 dark:hover:bg-[#132D52] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-pink-200/80 dark:border-[#173258] flex items-center gap-3">
              <img
                src={data.profile.avatarUrl}
                alt={data.profile.fullName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-xl object-cover border border-pink-300 dark:border-[#244574] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-black dark:text-white truncate">{data.profile.fullName}</p>
                <p className="text-[11px] text-slate-700 dark:text-pink-200/80 truncate">{data.profile.jobTitle}</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 sm:h-16 shrink-0 bg-[#FFF5FA]/95 dark:bg-[#0D1A30] backdrop-blur-sm border-b border-pink-200/80 dark:border-[#1B2F52] px-3.5 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-black dark:text-slate-200 hover:bg-pink-100 dark:hover:bg-[#162847] min-w-[40px] min-h-[40px] flex items-center justify-center"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden md:inline text-slate-700 dark:text-slate-400 whitespace-nowrap">
                Quản Lý Tài Chính Cá Nhân
              </span>
              <span className="hidden md:inline text-slate-400 dark:text-slate-600">/</span>
              <span className="font-bold text-black dark:text-white truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-pink-200 dark:border-[#233B63] bg-white dark:bg-[#0D1A30] text-black dark:text-slate-200 hover:bg-pink-50 dark:hover:bg-[#162847] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
              title={data.theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              aria-label="Đổi giao diện sáng tối"
            >
              {data.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => openAddTransaction('expense')}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-pink-300 hover:bg-pink-400 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap shrink-0 min-h-[40px] shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Thêm giao dịch</span>
              <span className="xs:hidden sm:hidden">Thêm</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Overlays */}
      <TransactionModal />
      <ConfirmDialog />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
}
