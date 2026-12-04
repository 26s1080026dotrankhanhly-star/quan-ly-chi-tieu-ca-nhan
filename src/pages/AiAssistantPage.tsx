import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Bot, Loader2, Send, User } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import {
  computeAccountBalances,
  computeBudgetStatuses,
  computeCategoryBreakdown,
  computeMonthlySeries,
  computeSummaryMetrics,
} from '../utils/calculations';
import { formatPercent, formatVND, getCurrentMonthKey } from '../utils/formatters';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  'Tháng này tôi đã tiêu bao nhiêu tiền?',
  'Tôi đang chi tiêu nhiều nhất ở khoản nào?',
  'Tôi có thể tiết kiệm được bao nhiêu mỗi tháng?',
  'Phân tích thói quen chi tiêu và cảnh báo ngân sách của tôi',
  'Đánh giá khả năng hoàn thành các mục tiêu tiết kiệm hiện tại',
  'Lập báo cáo tài chính tháng này bằng ngôn ngữ tự nhiên',
];

export function AiAssistantPage() {
  const { data } = useFinance();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const currentMonth = getCurrentMonthKey();

  const financialContext = useMemo(() => {
    const summary = computeSummaryMetrics(data.transactions, data.savingsGoals, currentMonth);
    const monthTxs = data.transactions.filter((t) => t.date.startsWith(currentMonth));
    const expenseBreak = computeCategoryBreakdown(monthTxs, data.categories, 'expense');
    const incomeBreak = computeCategoryBreakdown(monthTxs, data.categories, 'income');
    const budgets = computeBudgetStatuses(data.budgets, data.transactions, data.categories, currentMonth);
    const balances = computeAccountBalances(data.accounts, data.transactions, data.transfers);
    const series = computeMonthlySeries(data.transactions, 6, currentMonth);

    return {
      thangHienTai: currentMonth,
      tongSoGiaoDich: data.transactions.length,
      tongQuan: {
        tongSoDuHienTai: summary.totalBalance,
        thuNhapThangNay: summary.monthIncome,
        chiTieuThangNay: summary.monthExpense,
        chenhLechThangNay: summary.monthIncome - summary.monthExpense,
        tyLeTietKiemThangPhanTram: Number(summary.monthSavingsRate.toFixed(1)),
        tongTienTrongMucTieuTietKiem: summary.totalSavingsGoalsAmount,
      },
      chiTieuTheoDanhMucThangNay: expenseBreak.map((c) => ({
        danhMuc: c.name,
        soTien: c.amount,
        tyLePhanTram: Number(c.percentage.toFixed(1)),
        soGiaoDich: c.count,
      })),
      thuNhapTheoDanhMucThangNay: incomeBreak.map((c) => ({
        danhMuc: c.name,
        soTien: c.amount,
      })),
      tinhHinhNganSachThangNay: budgets.map((b) => ({
        hangMuc: b.categoryName,
        nganSachDuKien: b.budget.amount,
        daChiThucTe: b.spent,
        conLai: b.remaining,
        phanTramSuDung: Number(b.percentage.toFixed(1)),
        trangThai:
          b.status === 'exceeded'
            ? 'Vượt ngân sách'
            : b.status === 'warning'
            ? 'Cảnh báo >= 80%'
            : 'An toàn',
      })),
      mucTieuTietKiem: data.savingsGoals.map((g) => ({
        tenMucTieu: g.name,
        nhom: g.category,
        soTienCanDat: g.targetAmount,
        soTienHienCo: g.currentAmount,
        phanTramHoanThanh: Number(
          (g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0).toFixed(1)
        ),
        thoiHan: g.deadline,
      })),
      taiKhoan: data.accounts.map((a) => ({
        tenTaiKhoan: a.name,
        loai: a.type,
        soDuHienTai: balances[a.id] ?? a.initialBalance,
      })),
      xuHuong6Thang: series.map((s) => ({
        thang: s.monthKey,
        thuNhap: s.income,
        chiTieu: s.expense,
        dongTienRong: s.net,
        tyLeTietKiemPhanTram: Number(s.savingsRate.toFixed(1)),
      })),
      giaoDichThangNay: monthTxs
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 35)
        .map((t) => ({
          ngay: t.date,
          ten: t.title,
          loai: t.type === 'income' ? 'Thu nhập' : 'Chi tiêu',
          danhMuc: data.categories.find((c) => c.id === t.categoryId)?.name || 'Khác',
          soTien: t.amount,
        })),
    };
  }, [data, currentMonth]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          financialContext,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Không thể kết nối Trợ lý AI lúc này.');
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: payload.answer,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đã xảy ra lỗi khi phân tích dữ liệu.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Trợ lý AI Tài chính</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Phân tích chuyên sâu dựa trên dữ liệu giao dịch, ngân sách và mục tiêu tiết kiệm thực tế của bạn.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setErrorMsg(null);
            }}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
          >
            Cuộc trò chuyện mới
          </button>
        )}
      </div>

      {/* Live Financial Context Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Thu tháng {currentMonth.slice(5)}</span>
          <p className="mt-1 text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatVND(financialContext.tongQuan.thuNhapThangNay)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Chi tháng {currentMonth.slice(5)}</span>
          <p className="mt-1 text-base font-bold text-red-600 dark:text-red-400 tabular-nums">
            {formatVND(financialContext.tongQuan.chiTieuThangNay)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Tỷ lệ tiết kiệm tháng</span>
          <p className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatPercent(financialContext.tongQuan.tyLeTietKiemThangPhanTram)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Dữ liệu đang phân tích</span>
          <p className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {data.transactions.length} giao dịch
          </p>
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col h-[560px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Hỏi đáp trực tiếp về dữ liệu tài chính của bạn
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Trợ lý AI chỉ sử dụng số liệu thực tế từ sổ giao dịch, ngân sách và quỹ tiết kiệm hiện có để trả lời chính xác.
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-lg bg-pink-300 dark:bg-emerald-600 text-black dark:text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-pink-200 dark:bg-emerald-600 text-black dark:text-white border border-pink-300 dark:border-transparent'
                      : 'bg-slate-100 dark:bg-slate-800 text-black dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                  <div
                    className={`mt-1.5 text-[11px] ${
                      msg.role === 'user' ? 'text-slate-700 dark:text-emerald-100' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 text-black dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-pink-300 dark:bg-emerald-600 text-black dark:text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-300 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang phân tích dữ liệu tài chính thực tế của bạn...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi phân tích thu chi, ngân sách hoặc kế hoạch tiết kiệm..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-pink-300 hover:bg-pink-400 disabled:opacity-50 text-black border border-pink-400/70 dark:bg-pink-600 dark:hover:bg-pink-700 dark:text-white dark:border-transparent transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
