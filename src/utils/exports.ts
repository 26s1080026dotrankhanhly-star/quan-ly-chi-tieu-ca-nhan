import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { Account, Budget, Category, SavingsGoal, Transaction } from '../types/finance';
import {
  computeBudgetStatuses,
  computeCategoryBreakdown,
  computeMonthlySeries,
  computeSummaryMetrics,
} from './calculations';
import { formatDateVN, formatMonthVN, formatPercent, formatVND, getCurrentMonthKey, PAYMENT_METHOD_LABELS } from './formatters';

export function exportTransactionsCSV(
  transactions: Transaction[],
  categories: Category[],
  accounts: Account[],
  filename = 'bao-cao-giao-dich.csv'
) {
  const headers = ['Ngày', 'Tên giao dịch', 'Loại', 'Danh mục', 'Số tiền (VNĐ)', 'Tài khoản', 'Phương thức', 'Ghi chú'];
  const rows = transactions.map((tx) => {
    const catName = categories.find((c) => c.id === tx.categoryId)?.name || 'Khác';
    const accName = accounts.find((a) => a.id === tx.accountId)?.name || '';
    const typeLabel = tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu';
    const methodLabel = PAYMENT_METHOD_LABELS[tx.paymentMethod] || tx.paymentMethod;
    return [
      formatDateVN(tx.date),
      tx.title,
      typeLabel,
      catName,
      String(tx.amount),
      accName,
      methodLabel,
      tx.note || '',
    ];
  });

  const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportReportExcel(
  transactions: Transaction[],
  categories: Category[],
  budgets: Budget[],
  savingsGoals: SavingsGoal[],
  accounts: Account[],
  monthKey = getCurrentMonthKey()
) {
  const wb = XLSX.utils.book_new();
  const summary = computeSummaryMetrics(transactions, savingsGoals, monthKey);

  // Sheet 1: Tổng quan
  const overviewData = [
    ['BÁO CÁO TÀI CHÍNH CÁ NHÂN', formatMonthVN(monthKey)],
    [''],
    ['Chỉ tiêu', 'Giá trị'],
    ['Tổng số dư hiện tại (Thu - Chi)', summary.totalBalance],
    ['Thu nhập tháng hiện tại', summary.monthIncome],
    ['Chi tiêu tháng hiện tại', summary.monthExpense],
    ['Tỷ lệ tiết kiệm tháng (%)', Number(summary.monthSavingsRate.toFixed(1))],
    ['Tổng thu nhập ghi nhận', summary.totalIncome],
    ['Tổng chi tiêu ghi nhận', summary.totalExpense],
    ['Tổng tiền trong mục tiêu tiết kiệm', summary.totalSavingsGoalsAmount],
  ];
  const wsOverview = XLSX.utils.aoa_to_sheet(overviewData);
  wsOverview['!cols'] = [{ wch: 38 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsOverview, 'Tổng quan');

  // Sheet 2: Giao dịch
  const txRows = transactions.map((tx) => ({
    'Ngày': formatDateVN(tx.date),
    'Tên giao dịch': tx.title,
    'Loại': tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu',
    'Danh mục': categories.find((c) => c.id === tx.categoryId)?.name || 'Khác',
    'Số tiền (VNĐ)': tx.amount,
    'Tài khoản': accounts.find((a) => a.id === tx.accountId)?.name || '',
    'Phương thức': PAYMENT_METHOD_LABELS[tx.paymentMethod] || '',
    'Ghi chú': tx.note || '',
  }));
  const wsTx = XLSX.utils.json_to_sheet(txRows);
  wsTx['!cols'] = [
    { wch: 14 },
    { wch: 30 },
    { wch: 12 },
    { wch: 18 },
    { wch: 18 },
    { wch: 22 },
    { wch: 20 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTx, 'Giao dịch');

  // Sheet 3: Theo danh mục
  const expenseBreak = computeCategoryBreakdown(
    transactions.filter((t) => t.date.startsWith(monthKey)),
    categories,
    'expense'
  ).map((item) => ({
    'Danh mục chi tiêu': item.name,
    'Số giao dịch': item.count,
    'Tổng chi (VNĐ)': item.amount,
    'Tỷ trọng (%)': Number(item.percentage.toFixed(1)),
  }));
  const wsCat = XLSX.utils.json_to_sheet(expenseBreak);
  wsCat['!cols'] = [{ wch: 24 }, { wch: 15 }, { wch: 18 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsCat, 'Danh mục chi tiêu');

  // Sheet 4: Ngân sách
  const budgetRows = computeBudgetStatuses(budgets, transactions, categories, monthKey).map((b) => ({
    'Hạng mục': b.categoryName,
    'Ngân sách dự kiến (VNĐ)': b.budget.amount,
    'Chi tiêu thực tế (VNĐ)': b.spent,
    'Còn lại (VNĐ)': b.remaining,
    'Mức sử dụng (%)': Number(b.percentage.toFixed(1)),
    'Trạng thái': b.status === 'exceeded' ? 'Vượt ngân sách' : b.status === 'warning' ? 'Cảnh báo (>=80%)' : 'An toàn',
  }));
  const wsBudget = XLSX.utils.json_to_sheet(budgetRows);
  wsBudget['!cols'] = [{ wch: 24 }, { wch: 22 }, { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsBudget, 'Ngân sách');

  // Sheet 5: Tiết kiệm
  const goalRows = savingsGoals.map((g) => ({
    'Mục tiêu': g.name,
    'Nhóm': g.category,
    'Số tiền mục tiêu (VNĐ)': g.targetAmount,
    'Hiện có (VNĐ)': g.currentAmount,
    'Hoàn thành (%)': Number(((g.targetAmount > 0 ? g.currentAmount / g.targetAmount : 0) * 100).toFixed(1)),
    'Thời hạn': formatDateVN(g.deadline),
  }));
  const wsGoals = XLSX.utils.json_to_sheet(goalRows);
  wsGoals['!cols'] = [{ wch: 30 }, { wch: 18 }, { wch: 22 }, { wch: 20 }, { wch: 16 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsGoals, 'Mục tiêu tiết kiệm');

  XLSX.writeFile(wb, `bao-cao-tai-chinh-${monthKey}.xlsx`);
}

export function exportReportPDF(
  transactions: Transaction[],
  categories: Category[],
  budgets: Budget[],
  savingsGoals: SavingsGoal[],
  monthKey = getCurrentMonthKey()
) {
  // Render crisp Vietnamese typography on HiDPI canvas, then embed into PDF for 100% diacritic accuracy
  const scale = 2;
  const width = 794;
  const height = 1123;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, 96);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BÁO CÁO TÀI CHÍNH CÁ NHÂN', 40, 44);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Kỳ báo cáo: ${formatMonthVN(monthKey)}  ·  Đơn vị: VNĐ  ·  Ngày xuất: ${formatDateVN(new Date().toISOString().slice(0, 10))}`, 40, 70);

  const summary = computeSummaryMetrics(transactions, savingsGoals, monthKey);
  const monthlySeries = computeMonthlySeries(transactions, 6, monthKey);
  const monthExpenses = transactions.filter((t) => t.type === 'expense' && t.date.startsWith(monthKey));
  const topCategories = computeCategoryBreakdown(monthExpenses, categories, 'expense').slice(0, 6);
  const budgetStatuses = computeBudgetStatuses(budgets, transactions, categories, monthKey).slice(0, 6);

  // KPI cards row
  const kpis = [
    { label: 'Tổng số dư hiện tại', value: formatVND(summary.totalBalance), color: '#0f172a' },
    { label: 'Thu nhập trong tháng', value: formatVND(summary.monthIncome), color: '#059669' },
    { label: 'Chi tiêu trong tháng', value: formatVND(summary.monthExpense), color: '#dc2626' },
    { label: 'Tỷ lệ tiết kiệm tháng', value: formatPercent(summary.monthSavingsRate), color: '#1d4ed8' },
  ];

  let y = 126;
  const cardW = (width - 80 - 36) / 4;
  kpis.forEach((k, idx) => {
    const x = 40 + idx * (cardW + 12);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.fillRect(x, y, cardW, 74);
    ctx.strokeRect(x, y, cardW, 74);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.label, x + 12, y + 24);

    ctx.fillStyle = k.color;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(k.value, x + 12, y + 52);
  });

  // Section: Phân bổ chi tiêu theo danh mục
  y = 236;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('1. Chi tiêu theo danh mục (tháng hiện tại)', 40, y);
  y += 18;

  if (topCategories.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Chưa có dữ liệu chi tiêu trong kỳ này.', 40, y + 20);
    y += 42;
  } else {
    topCategories.forEach((cat) => {
      y += 28;
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(cat.name, 40, y);

      ctx.fillStyle = '#0f172a';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatVND(cat.amount)} (${formatPercent(cat.percentage)})`, 220, y);

      // Bar
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(430, y - 9, 320, 8);
      ctx.fillStyle = cat.color || '#059669';
      ctx.fillRect(430, y - 9, Math.max(4, (Math.min(100, cat.percentage) / 100) * 320), 8);
    });
  }

  // Section: Theo dõi ngân sách
  y += 44;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('2. Tình hình thực hiện ngân sách', 40, y);
  y += 18;

  if (budgetStatuses.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Chưa thiết lập ngân sách cho kỳ này.', 40, y + 20);
    y += 42;
  } else {
    budgetStatuses.forEach((b) => {
      y += 26;
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.categoryName, 40, y);

      ctx.fillStyle = b.status === 'exceeded' ? '#dc2626' : b.status === 'warning' ? '#d97706' : '#059669';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatVND(b.spent)} / ${formatVND(b.budget.amount)} (${formatPercent(b.percentage)})`, 260, y);
    });
  }

  // Section: So sánh 6 tháng gần nhất
  y += 44;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('3. Dòng tiền 6 tháng gần nhất', 40, y);
  y += 22;

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(40, y, width - 80, 28);
  ctx.fillStyle = '#475569';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tháng', 52, y + 18);
  ctx.fillText('Thu nhập', 180, y + 18);
  ctx.fillText('Chi tiêu', 360, y + 18);
  ctx.fillText('Dòng tiền ròng', 540, y + 18);
  ctx.fillText('Tiết kiệm', 690, y + 18);
  y += 28;

  monthlySeries.forEach((pt, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
    ctx.fillRect(40, y, width - 80, 26);
    ctx.fillStyle = '#0f172a';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(pt.label, 52, y + 17);
    ctx.fillStyle = '#059669';
    ctx.fillText(formatVND(pt.income), 180, y + 17);
    ctx.fillStyle = '#dc2626';
    ctx.fillText(formatVND(pt.expense), 360, y + 17);
    ctx.fillStyle = pt.net >= 0 ? '#0f172a' : '#dc2626';
    ctx.fillText(formatVND(pt.net), 540, y + 17);
    ctx.fillStyle = '#334155';
    ctx.fillText(formatPercent(pt.savingsRate), 690, y + 17);
    y += 26;
  });

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Quản Lý Tài Chính Cá Nhân · Báo cáo được tổng hợp từ dữ liệu giao dịch thực tế.', 40, height - 32);

  const imgData = canvas.toDataURL('image/png');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pdfWidth = doc.internal.pageSize.getWidth();
  const pdfHeight = doc.internal.pageSize.getHeight();
  doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  doc.save(`bao-cao-tai-chinh-${monthKey}.pdf`);
}
