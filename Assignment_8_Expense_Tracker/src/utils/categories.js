export const EXPENSE_CATEGORIES = [
  {
    name: 'Food & Dining',
    color: '#f97316',
    rgb: '249, 115, 22',
    icon: 'Utensils',
    description: 'Groceries, cafes, restaurants, food delivery'
  },
  {
    name: 'Housing & Rent',
    color: '#6366f1',
    rgb: '99, 102, 241',
    icon: 'Home',
    description: 'Rent, mortgage, maintenance, furnishings'
  },
  {
    name: 'Transportation',
    color: '#06b6d4',
    rgb: '6, 182, 212',
    icon: 'Car',
    description: 'Fuel, metro, cabs, vehicle servicing'
  },
  {
    name: 'Shopping',
    color: '#ec4899',
    rgb: '236, 72, 153',
    icon: 'ShoppingBag',
    description: 'Apparel, electronics, gadgets, lifestyle'
  },
  {
    name: 'Utilities & Bills',
    color: '#eab308',
    rgb: '234, 179, 8',
    icon: 'Zap',
    description: 'Electricity, broadband, mobile, subscriptions'
  },
  {
    name: 'Healthcare',
    color: '#ef4444',
    rgb: '239, 68, 68',
    icon: 'HeartPulse',
    description: 'Pharmacy, consultations, health insurance'
  },
  {
    name: 'Entertainment',
    color: '#a855f7',
    rgb: '168, 85, 247',
    icon: 'Film',
    description: 'Movies, streaming, games, outings'
  },
  {
    name: 'Education',
    color: '#3b82f6',
    rgb: '59, 130, 246',
    icon: 'GraduationCap',
    description: 'Courses, books, tuition, certifications'
  },
  {
    name: 'Other Expense',
    color: '#64748b',
    rgb: '100, 116, 139',
    icon: 'Tag',
    description: 'Miscellaneous & uncategorized spending'
  }
];

export const INCOME_CATEGORIES = [
  {
    name: 'Salary',
    color: '#10b981',
    rgb: '16, 185, 129',
    icon: 'Briefcase',
    description: 'Monthly payroll & fixed compensation'
  },
  {
    name: 'Freelance',
    color: '#14b8a6',
    rgb: '20, 184, 166',
    icon: 'Laptop',
    description: 'Client projects, consulting, contract work'
  },
  {
    name: 'Investments',
    color: '#22c55e',
    rgb: '34, 197, 94',
    icon: 'TrendingUp',
    description: 'Dividends, interest, mutual funds, stocks'
  },
  {
    name: 'Business',
    color: '#0ea5e9',
    rgb: '14, 165, 233',
    icon: 'Building2',
    description: 'Side venture revenue & sales'
  },
  {
    name: 'Gifts & Bonus',
    color: '#84cc16',
    rgb: '132, 204, 22',
    icon: 'Gift',
    description: 'Performance bonus, cashback, gifts'
  },
  {
    name: 'Other Income',
    color: '#6ee7b7',
    rgb: '110, 231, 183',
    icon: 'Wallet',
    description: 'Refunds, reimbursements, other inflows'
  }
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const PAYMENT_METHODS = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Cash',
  'Net Banking'
];

export const getCategoryMeta = (categoryName, type = 'expense') => {
  const found = ALL_CATEGORIES.find((c) => c.name === categoryName);
  if (found) return found;
  return type === 'income'
    ? INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1]
    : EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
};
