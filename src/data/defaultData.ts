import { Account, AccountTransfer, AppData, Budget, Category, SavingsGoal, Transaction, UserProfile } from '../types/finance';
import { getCurrentMonthKey, shiftMonthKey } from '../utils/formatters';

export const DEFAULT_CATEGORIES: Category[] = [
  // Danh mục thu nhập
  { id: 'cat_inc_salary', name: 'Lương', type: 'income', color: '#059669', icon: 'Briefcase', isDefault: true },
  { id: 'cat_inc_bonus', name: 'Thưởng', type: 'income', color: '#10b981', icon: 'Award', isDefault: true },
  { id: 'cat_inc_business', name: 'Kinh doanh', type: 'income', color: '#0284c7', icon: 'Store', isDefault: true },
  { id: 'cat_inc_invest', name: 'Đầu tư', type: 'income', color: '#1d4ed8', icon: 'TrendingUp', isDefault: true },
  { id: 'cat_inc_side', name: 'Thu nhập phụ', type: 'income', color: '#0d9488', icon: 'Laptop', isDefault: true },
  { id: 'cat_inc_other', name: 'Khác', type: 'income', color: '#64748b', icon: 'PlusCircle', isDefault: true },

  // Danh mục chi tiêu
  { id: 'cat_exp_food', name: 'Ăn uống', type: 'expense', color: '#ea580c', icon: 'Utensils', isDefault: true },
  { id: 'cat_exp_shopping', name: 'Mua sắm', type: 'expense', color: '#dc2626', icon: 'ShoppingBag', isDefault: true },
  { id: 'cat_exp_housing', name: 'Nhà ở', type: 'expense', color: '#1e3a8a', icon: 'Home', isDefault: true },
  { id: 'cat_exp_utilities', name: 'Điện nước', type: 'expense', color: '#0284c7', icon: 'Zap', isDefault: true },
  { id: 'cat_exp_transport', name: 'Đi lại', type: 'expense', color: '#0f766e', icon: 'Car', isDefault: true },
  { id: 'cat_exp_education', name: 'Giáo dục', type: 'expense', color: '#2563eb', icon: 'GraduationCap', isDefault: true },
  { id: 'cat_exp_health', name: 'Y tế', type: 'expense', color: '#e11d48', icon: 'HeartPulse', isDefault: true },
  { id: 'cat_exp_entertainment', name: 'Giải trí', type: 'expense', color: '#7c3aed', icon: 'Film', isDefault: true },
  { id: 'cat_exp_travel', name: 'Du lịch', type: 'expense', color: '#0891b2', icon: 'Plane', isDefault: true },
  { id: 'cat_exp_bills', name: 'Hóa đơn', type: 'expense', color: '#475569', icon: 'Receipt', isDefault: true },
  { id: 'cat_exp_family', name: 'Gia đình', type: 'expense', color: '#d97706', icon: 'Users', isDefault: true },
  { id: 'cat_exp_other', name: 'Khác', type: 'expense', color: '#64748b', icon: 'Package', isDefault: true },
];

export const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'acc_cash',
    name: 'Ví tiền mặt',
    type: 'cash',
    initialBalance: 3500000,
    institution: 'Tiền mặt cá nhân',
    note: 'Chi tiêu hằng ngày',
    color: '#059669',
  },
  {
    id: 'acc_bank',
    name: 'Vietcombank Chính',
    type: 'bank',
    initialBalance: 24500000,
    institution: 'Ngân hàng Vietcombank',
    note: 'Tài khoản nhận lương & thanh toán hóa đơn',
    color: '#1e3a8a',
  },
  {
    id: 'acc_ewallet',
    name: 'Ví điện tử MoMo',
    type: 'ewallet',
    initialBalance: 2800000,
    institution: 'MoMo',
    note: 'Thanh toán nhanh, đặt đồ ăn & đi lại',
    color: '#be185d',
  },
  {
    id: 'acc_savings',
    name: 'Tài khoản tích lũy',
    type: 'savings',
    initialBalance: 45000000,
    institution: 'Techcombank Savings',
    note: 'Dự phòng và mục tiêu dài hạn',
    color: '#0f766e',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Đỗ Trần Khánh Ly',
  email: 'khanhly.finance@example.vn',
  phone: '0912 345 678',
  jobTitle: 'Chuyên viên Phân tích Kinh doanh',
  currency: 'VND',
  dateFormat: 'DD/MM/YYYY',
  avatarUrl: '/src/assets/images/avatar_tai_chinh_user_1796351038109.jpg',
  notifications: {
    budgetAlert80: true,
    budgetExceeded: true,
    savingsReminder: true,
    weeklySummary: false,
  },
};

function makeDateInMonth(monthKey: string, day: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${y}-${String(m).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export function createSampleDataset(): {
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  transfers: AccountTransfer[];
} {
  const m0 = getCurrentMonthKey(); // Tháng hiện tại
  const m1 = shiftMonthKey(m0, -1);
  const m2 = shiftMonthKey(m0, -2);
  const m3 = shiftMonthKey(m0, -3);
  const m4 = shiftMonthKey(m0, -4);
  const m5 = shiftMonthKey(m0, -5);

  const today = new Date();
  const currentDay = today.getDate();
  const d = (offsetFromToday: number) => {
    const dt = new Date(today);
    dt.setDate(dt.getDate() - offsetFromToday);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const transactions: Transaction[] = [
    // Tháng hiện tại (m0)
    {
      id: 'tx_s_01',
      title: 'Lương tháng chính thức',
      amount: 26500000,
      type: 'income',
      categoryId: 'cat_inc_salary',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: makeDateInMonth(m0, Math.min(2, currentDay)),
      note: 'Lương cơ bản và phụ cấp công việc',
      isSample: true,
    },
    {
      id: 'tx_s_02',
      title: 'Thưởng hiệu suất dự án Q4',
      amount: 4800000,
      type: 'income',
      categoryId: 'cat_inc_bonus',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: makeDateInMonth(m0, Math.min(3, currentDay)),
      note: 'Hoàn thành vượt tiến độ bàn giao hệ thống',
      isSample: true,
    },
    {
      id: 'tx_s_03',
      title: 'Dự án tư vấn phân tích dữ liệu',
      amount: 3500000,
      type: 'income',
      categoryId: 'cat_inc_side',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: d(1),
      note: 'Thu nhập ngoài giờ cuối tuần',
      isSample: true,
    },
    {
      id: 'tx_s_04',
      title: 'Tiền thuê căn hộ tháng này',
      amount: 6800000,
      type: 'expense',
      categoryId: 'cat_exp_housing',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: makeDateInMonth(m0, 1),
      note: 'Thanh toán tiền thuê nhà cố định hàng tháng',
      isSample: true,
    },
    {
      id: 'tx_s_05',
      title: 'Hóa đơn điện, nước & Internet',
      amount: 1280000,
      type: 'expense',
      categoryId: 'cat_exp_utilities',
      accountId: 'acc_ewallet',
      paymentMethod: 'ewallet',
      date: makeDateInMonth(m0, Math.min(2, currentDay)),
      note: 'Điện sinh hoạt 840k, nước 190k, cáp quang 250k',
      isSample: true,
    },
    {
      id: 'tx_s_06',
      title: 'Đi siêu thị thực phẩm tuần',
      amount: 1650000,
      type: 'expense',
      categoryId: 'cat_exp_food',
      accountId: 'acc_ewallet',
      paymentMethod: 'ewallet',
      date: d(2),
      note: 'Rau củ, thịt cá, sữa và đồ dùng bếp',
      isSample: true,
    },
    {
      id: 'tx_s_07',
      title: 'Ăn trưa văn phòng & cà phê',
      amount: 1420000,
      type: 'expense',
      categoryId: 'cat_exp_food',
      accountId: 'acc_cash',
      paymentMethod: 'cash',
      date: d(0),
      note: 'Cơm trưa và họp nhóm tại quán cà phê',
      isSample: true,
    },
    {
      id: 'tx_s_08',
      title: 'Tiệc sinh nhật đồng nghiệp',
      amount: 1380000,
      type: 'expense',
      categoryId: 'cat_exp_food',
      accountId: 'acc_ewallet',
      paymentMethod: 'ewallet',
      date: d(1),
      note: 'Liên hoan buổi tối tại nhà hàng',
      isSample: true,
    },
    {
      id: 'tx_s_09',
      title: 'Mua áo khoác & giày công sở',
      amount: 3450000,
      type: 'expense',
      categoryId: 'cat_exp_shopping',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: d(1),
      note: 'Chuẩn bị trang phục mùa đông',
      isSample: true,
    },
    {
      id: 'tx_s_10',
      title: 'Xăng xe & bảo dưỡng định kỳ',
      amount: 780000,
      type: 'expense',
      categoryId: 'cat_exp_transport',
      accountId: 'acc_cash',
      paymentMethod: 'cash',
      date: d(2),
      note: 'Thay nhớt và đổ đầy bình xăng',
      isSample: true,
    },
    {
      id: 'tx_s_11',
      title: 'Khám sức khỏe tổng quát & vitamin',
      amount: 1450000,
      type: 'expense',
      categoryId: 'cat_exp_health',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: d(0),
      note: 'Kiểm tra định kỳ cuối năm',
      isSample: true,
    },
    {
      id: 'tx_s_12',
      title: 'Biếu bố mẹ chi tiêu gia đình',
      amount: 2500000,
      type: 'expense',
      categoryId: 'cat_exp_family',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: makeDateInMonth(m0, Math.min(3, currentDay)),
      note: 'Chuyển khoản định kỳ hàng tháng',
      isSample: true,
    },
    {
      id: 'tx_s_13',
      title: 'Đăng ký khóa học tiếng Anh giao tiếp',
      amount: 1950000,
      type: 'expense',
      categoryId: 'cat_exp_education',
      accountId: 'acc_bank',
      paymentMethod: 'bank',
      date: d(2),
      note: 'Học phí tháng mới',
      isSample: true,
    },

    // Tháng m1 (tháng trước)
    { id: 'tx_s_m1_1', title: 'Lương tháng trước', amount: 26500000, type: 'income', categoryId: 'cat_inc_salary', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m1, 5), note: 'Lương tháng', isSample: true },
    { id: 'tx_s_m1_2', title: 'Cổ tức chứng khoán ETF', amount: 2100000, type: 'income', categoryId: 'cat_inc_invest', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m1, 18), note: 'Lợi nhuận đầu tư quý', isSample: true },
    { id: 'tx_s_m1_3', title: 'Tiền thuê nhà', amount: 6800000, type: 'expense', categoryId: 'cat_exp_housing', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m1, 2), note: 'Cố định', isSample: true },
    { id: 'tx_s_m1_4', title: 'Ăn uống cả tháng', amount: 4650000, type: 'expense', categoryId: 'cat_exp_food', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m1, 14), note: 'Siêu thị và ăn ngoài', isSample: true },
    { id: 'tx_s_m1_5', title: 'Điện nước & Wifi', amount: 1190000, type: 'expense', categoryId: 'cat_exp_utilities', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m1, 10), note: 'Hóa đơn tiện ích', isSample: true },
    { id: 'tx_s_m1_6', title: 'Đi lại & Grab', amount: 1350000, type: 'expense', categoryId: 'cat_exp_transport', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m1, 20), note: 'Di chuyển công tác', isSample: true },
    { id: 'tx_s_m1_7', title: 'Xem phim & hòa nhạc cuối tuần', amount: 980000, type: 'expense', categoryId: 'cat_exp_entertainment', accountId: 'acc_cash', paymentMethod: 'cash', date: makeDateInMonth(m1, 22), note: 'Giải trí cuối tuần', isSample: true },
    { id: 'tx_s_m1_8', title: 'Gửi gia đình', amount: 2500000, type: 'expense', categoryId: 'cat_exp_family', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m1, 7), note: 'Hỗ trợ gia đình', isSample: true },

    // Tháng m2
    { id: 'tx_s_m2_1', title: 'Lương chính thức', amount: 25500000, type: 'income', categoryId: 'cat_inc_salary', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m2, 5), note: 'Lương tháng', isSample: true },
    { id: 'tx_s_m2_2', title: 'Bán hàng online cuối tuần', amount: 2900000, type: 'income', categoryId: 'cat_inc_business', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m2, 19), note: 'Kinh doanh nhỏ', isSample: true },
    { id: 'tx_s_m2_3', title: 'Tiền thuê căn hộ', amount: 6800000, type: 'expense', categoryId: 'cat_exp_housing', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m2, 2), note: 'Thuê nhà', isSample: true },
    { id: 'tx_s_m2_4', title: 'Chuyến du lịch Đà Lạt 3 ngày', amount: 5200000, type: 'expense', categoryId: 'cat_exp_travel', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m2, 16), note: 'Vé máy bay và khách sạn', isSample: true },
    { id: 'tx_s_m2_5', title: 'Chi phí ăn uống', amount: 4200000, type: 'expense', categoryId: 'cat_exp_food', accountId: 'acc_cash', paymentMethod: 'cash', date: makeDateInMonth(m2, 11), note: 'Ăn uống sinh hoạt', isSample: true },
    { id: 'tx_s_m2_6', title: 'Mua sách chuyên ngành', amount: 740000, type: 'expense', categoryId: 'cat_exp_education', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m2, 24), note: 'Sách tài chính & SQL', isSample: true },

    // Tháng m3
    { id: 'tx_s_m3_1', title: 'Lương tháng', amount: 25500000, type: 'income', categoryId: 'cat_inc_salary', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m3, 5), note: 'Lương', isSample: true },
    { id: 'tx_s_m3_2', title: 'Thuê nhà', amount: 6800000, type: 'expense', categoryId: 'cat_exp_housing', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m3, 2), note: 'Tiền nhà', isSample: true },
    { id: 'tx_s_m3_3', title: 'Ăn uống & sinh hoạt', amount: 4400000, type: 'expense', categoryId: 'cat_exp_food', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m3, 15), note: 'Ăn uống', isSample: true },
    { id: 'tx_s_m3_4', title: 'Sửa chữa laptop làm việc', amount: 2300000, type: 'expense', categoryId: 'cat_exp_bills', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m3, 21), note: 'Nâng cấp RAM & vệ sinh', isSample: true },

    // Tháng m4
    { id: 'tx_s_m4_1', title: 'Lương tháng', amount: 24500000, type: 'income', categoryId: 'cat_inc_salary', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m4, 5), note: 'Lương', isSample: true },
    { id: 'tx_s_m4_2', title: 'Thưởng sáng kiến cải tiến', amount: 3000000, type: 'income', categoryId: 'cat_inc_bonus', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m4, 15), note: 'Thưởng nội bộ', isSample: true },
    { id: 'tx_s_m4_3', title: 'Tiền thuê căn hộ', amount: 6500000, type: 'expense', categoryId: 'cat_exp_housing', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m4, 2), note: 'Thuê nhà', isSample: true },
    { id: 'tx_s_m4_4', title: 'Ăn uống & mua sắm', amount: 5600000, type: 'expense', categoryId: 'cat_exp_food', accountId: 'acc_cash', paymentMethod: 'cash', date: makeDateInMonth(m4, 18), note: 'Sinh hoạt tháng', isSample: true },

    // Tháng m5
    { id: 'tx_s_m5_1', title: 'Lương tháng', amount: 24500000, type: 'income', categoryId: 'cat_inc_salary', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m5, 5), note: 'Lương', isSample: true },
    { id: 'tx_s_m5_2', title: 'Tiền thuê căn hộ', amount: 6500000, type: 'expense', categoryId: 'cat_exp_housing', accountId: 'acc_bank', paymentMethod: 'bank', date: makeDateInMonth(m5, 2), note: 'Thuê nhà', isSample: true },
    { id: 'tx_s_m5_3', title: 'Ăn uống & đi lại', amount: 5100000, type: 'expense', categoryId: 'cat_exp_food', accountId: 'acc_ewallet', paymentMethod: 'ewallet', date: makeDateInMonth(m5, 17), note: 'Chi tiêu tháng', isSample: true },
  ];

  // Ngân sách tháng hiện tại (thiết kế để Ăn uống ~89% cảnh báo vàng, Mua sắm >100% cảnh báo đỏ)
  const budgets: Budget[] = [
    { id: 'bdg_overall', categoryId: 'OVERALL', month: m0, amount: 24000000, isSample: true },
    { id: 'bdg_food', categoryId: 'cat_exp_food', month: m0, amount: 5000000, isSample: true },
    { id: 'bdg_shopping', categoryId: 'cat_exp_shopping', month: m0, amount: 3000000, isSample: true },
    { id: 'bdg_housing', categoryId: 'cat_exp_housing', month: m0, amount: 7000000, isSample: true },
    { id: 'bdg_utilities', categoryId: 'cat_exp_utilities', month: m0, amount: 1500000, isSample: true },
    { id: 'bdg_transport', categoryId: 'cat_exp_transport', month: m0, amount: 1500000, isSample: true },
    { id: 'bdg_health', categoryId: 'cat_exp_health', month: m0, amount: 2000000, isSample: true },
    { id: 'bdg_education', categoryId: 'cat_exp_education', month: m0, amount: 2500000, isSample: true },
    { id: 'bdg_family', categoryId: 'cat_exp_family', month: m0, amount: 3000000, isSample: true },
  ];

  const savingsGoals: SavingsGoal[] = [
    {
      id: 'goal_emergency',
      name: 'Quỹ dự phòng khẩn cấp (6 tháng)',
      category: 'Quỹ dự phòng',
      targetAmount: 90000000,
      currentAmount: 58000000,
      deadline: shiftMonthKey(m0, 6) + '-28',
      note: 'Đảm bảo an toàn tài chính cho 6 tháng chi tiêu thiết yếu',
      contributions: [
        { id: 'sc_1', goalId: 'goal_emergency', amount: 38000000, date: makeDateInMonth(m3, 10), accountId: 'acc_bank', note: 'Chuyển quỹ tích lũy ban đầu' },
        { id: 'sc_2', goalId: 'goal_emergency', amount: 10000000, date: makeDateInMonth(m2, 10), accountId: 'acc_bank', note: 'Trích lương tháng' },
        { id: 'sc_3', goalId: 'goal_emergency', amount: 10000000, date: makeDateInMonth(m1, 10), accountId: 'acc_bank', note: 'Trích lương và cổ tức' },
      ],
      isSample: true,
    },
    {
      id: 'goal_vehicle',
      name: 'Mua xe máy điện mới',
      category: 'Mua xe',
      targetAmount: 42000000,
      currentAmount: 27500000,
      deadline: shiftMonthKey(m0, 4) + '-15',
      note: 'Nâng cấp phương tiện di chuyển tiết kiệm nhiên liệu',
      contributions: [
        { id: 'sc_4', goalId: 'goal_vehicle', amount: 20000000, date: makeDateInMonth(m2, 20), accountId: 'acc_bank', note: 'Tiền thưởng dự án' },
        { id: 'sc_5', goalId: 'goal_vehicle', amount: 7500000, date: makeDateInMonth(m1, 20), accountId: 'acc_bank', note: 'Đóng góp định kỳ' },
      ],
      isSample: true,
    },
    {
      id: 'goal_travel',
      name: 'Du lịch Nhật Bản mùa hoa anh đào',
      category: 'Du lịch',
      targetAmount: 35000000,
      currentAmount: 14000000,
      deadline: shiftMonthKey(m0, 5) + '-01',
      note: 'Chuyến đi tự túc 7 ngày cùng gia đình',
      contributions: [
        { id: 'sc_6', goalId: 'goal_travel', amount: 9000000, date: makeDateInMonth(m2, 25), accountId: 'acc_ewallet', note: 'Tiền thu nhập phụ' },
        { id: 'sc_7', goalId: 'goal_travel', amount: 5000000, date: makeDateInMonth(m1, 25), accountId: 'acc_bank', note: 'Trích tiết kiệm tháng' },
      ],
      isSample: true,
    },
    {
      id: 'goal_study',
      name: 'Chứng chỉ Phân tích Tài chính CFA',
      category: 'Học tập',
      targetAmount: 24000000,
      currentAmount: 16500000,
      deadline: shiftMonthKey(m0, 3) + '-20',
      note: 'Lệ phí thi và tài liệu ôn luyện chuyên sâu',
      contributions: [
        { id: 'sc_8', goalId: 'goal_study', amount: 16500000, date: makeDateInMonth(m1, 12), accountId: 'acc_bank', note: 'Quỹ phát triển bản thân' },
      ],
      isSample: true,
    },
  ];

  const transfers: AccountTransfer[] = [
    {
      id: 'tr_s_1',
      fromAccountId: 'acc_bank',
      toAccountId: 'acc_ewallet',
      amount: 3000000,
      date: makeDateInMonth(m0, 2),
      note: 'Nạp ví MoMo chi tiêu ăn uống & hóa đơn',
    },
    {
      id: 'tr_s_2',
      fromAccountId: 'acc_bank',
      toAccountId: 'acc_cash',
      amount: 2000000,
      date: makeDateInMonth(m0, 3),
      note: 'Rút tiền mặt chi tiêu lặt vặt',
    },
  ];

  return { transactions, budgets, savingsGoals, transfers };
}

export function createInitialAppData(): AppData {
  const sample = createSampleDataset();
  return {
    transactions: sample.transactions,
    categories: DEFAULT_CATEGORIES,
    budgets: sample.budgets,
    savingsGoals: sample.savingsGoals,
    accounts: DEFAULT_ACCOUNTS,
    transfers: sample.transfers,
    profile: DEFAULT_PROFILE,
    theme: 'light',
  };
}
