import { getCategoryMeta } from './categories.js';

const pad = (n) => String(n).padStart(2, '0');

export const getMonthKey = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return getCurrentMonthKey();
  return dateStr.slice(0, 7); // YYYY-MM
};

export const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
};

export const shiftMonthKey = (monthKey, deltaMonths) => {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const formatMonthLabel = (monthKey) => {
  if (!monthKey || monthKey === 'all') return 'All Time';
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const formatShortMonthLabel = (monthKey) => {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
};

export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '—';
  const [y, m, day] = dateStr.split('-').map(Number);
  const d = new Date(y, m - 1, day);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const getAvailableMonths = (transactions) => {
  const set = new Set();
  const current = getCurrentMonthKey();
  // Always provide the last 6 months for smooth navigation
  for (let i = 0; i < 6; i++) {
    set.add(shiftMonthKey(current, -i));
  }
  transactions.forEach((tx) => {
    if (tx.date) set.add(getMonthKey(tx.date));
  });
  return Array.from(set).sort((a, b) => b.localeCompare(a));
};

export const computeMonthlySummary = (transactions, monthKey) => {
  const inMonth =
    monthKey === 'all'
      ? transactions
      : transactions.filter((tx) => getMonthKey(tx.date) === monthKey);

  let income = 0;
  let expense = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  const catTotals = {};

  inMonth.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      income += amt;
      incomeCount += 1;
    } else {
      expense += amt;
      expenseCount += 1;
      catTotals[tx.category] = (catTotals[tx.category] || 0) + amt;
    }
  });

  const netBalance = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  // Days elapsed for daily average
  let divisorDays = 30;
  if (monthKey !== 'all') {
    const [y, m] = monthKey.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const currentKey = getCurrentMonthKey();
    divisorDays = monthKey === currentKey ? Math.max(1, new Date().getDate()) : daysInMonth;
  } else if (inMonth.length > 0) {
    const uniqueDays = new Set(inMonth.map((t) => t.date)).size;
    divisorDays = Math.max(1, uniqueDays);
  }
  const avgDailySpend = expense / divisorDays;

  // Top spending category
  let topCategory = null;
  const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  if (sortedCats.length > 0) {
    const [category, amount] = sortedCats[0];
    topCategory = {
      category,
      amount,
      percentage: expense > 0 ? Math.round((amount / expense) * 100) : 0,
      meta: getCategoryMeta(category, 'expense')
    };
  }

  // Previous month delta (when viewing a specific month)
  let prevIncome = 0;
  let prevExpense = 0;
  let expenseChangePct = null;
  let incomeChangePct = null;

  if (monthKey !== 'all') {
    const prevKey = shiftMonthKey(monthKey, -1);
    transactions.forEach((tx) => {
      if (getMonthKey(tx.date) === prevKey) {
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'income') prevIncome += amt;
        else prevExpense += amt;
      }
    });
    if (prevExpense > 0) {
      expenseChangePct = Math.round(((expense - prevExpense) / prevExpense) * 100);
    }
    if (prevIncome > 0) {
      incomeChangePct = Math.round(((income - prevIncome) / prevIncome) * 100);
    }
  }

  return {
    income,
    expense,
    netBalance,
    savingsRate,
    transactionCount: inMonth.length,
    incomeCount,
    expenseCount,
    avgDailySpend,
    topCategory,
    prevIncome,
    prevExpense,
    expenseChangePct,
    incomeChangePct
  };
};

export const computeCategoryBreakdown = (transactions, monthKey = 'all') => {
  const filtered = transactions.filter(
    (tx) => tx.type === 'expense' && (monthKey === 'all' || getMonthKey(tx.date) === monthKey)
  );

  const map = {};
  let totalExpense = 0;

  filtered.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    totalExpense += amt;
    if (!map[tx.category]) {
      map[tx.category] = { amount: 0, count: 0 };
    }
    map[tx.category].amount += amt;
    map[tx.category].count += 1;
  });

  return Object.entries(map)
    .map(([category, data]) => {
      const meta = getCategoryMeta(category, 'expense');
      return {
        category,
        amount: data.amount,
        count: data.count,
        percentage: totalExpense > 0 ? (data.amount / totalExpense) * 100 : 0,
        color: meta.color,
        rgb: meta.rgb,
        icon: meta.icon
      };
    })
    .sort((a, b) => b.amount - a.amount);
};

export const computeIncomeVsExpenseSeries = (transactions, anchorMonthKey, mode = '6months') => {
  const targetMonth = anchorMonthKey === 'all' ? getCurrentMonthKey() : anchorMonthKey;

  if (mode === 'weekly') {
    const [y, m] = targetMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const weeks = [
      { label: 'Wk 1', rangeLabel: 'Days 1–7', start: 1, end: 7, income: 0, expense: 0 },
      { label: 'Wk 2', rangeLabel: 'Days 8–14', start: 8, end: 14, income: 0, expense: 0 },
      { label: 'Wk 3', rangeLabel: 'Days 15–21', start: 15, end: 21, income: 0, expense: 0 },
      { label: 'Wk 4', rangeLabel: 'Days 22–28', start: 22, end: 28, income: 0, expense: 0 }
    ];
    if (daysInMonth > 28) {
      weeks.push({
        label: 'Wk 5',
        rangeLabel: `Days 29–${daysInMonth}`,
        start: 29,
        end: daysInMonth,
        income: 0,
        expense: 0
      });
    }

    transactions
      .filter((tx) => getMonthKey(tx.date) === targetMonth)
      .forEach((tx) => {
        const day = Number(tx.date.split('-')[2]);
        const wk = weeks.find((w) => day >= w.start && day <= w.end);
        if (wk) {
          if (tx.type === 'income') wk.income += Number(tx.amount) || 0;
          else wk.expense += Number(tx.amount) || 0;
        }
      });

    return weeks.map((w) => ({
      ...w,
      fullLabel: `${w.label} (${w.rangeLabel})`,
      net: w.income - w.expense
    }));
  }

  // Default: 6-month trailing window ending at targetMonth
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const mk = shiftMonthKey(targetMonth, -i);
    months.push({
      monthKey: mk,
      label: formatShortMonthLabel(mk),
      fullLabel: formatMonthLabel(mk),
      income: 0,
      expense: 0
    });
  }

  const lookup = Object.fromEntries(months.map((m) => [m.monthKey, m]));
  transactions.forEach((tx) => {
    const mk = getMonthKey(tx.date);
    if (lookup[mk]) {
      if (tx.type === 'income') lookup[mk].income += Number(tx.amount) || 0;
      else lookup[mk].expense += Number(tx.amount) || 0;
    }
  });

  return months.map((m) => ({
    ...m,
    net: m.income - m.expense,
    isCurrent: m.monthKey === targetMonth
  }));
};

export const computeDailyExpenseTrend = (transactions, monthKey) => {
  const targetMonth = monthKey === 'all' ? getCurrentMonthKey() : monthKey;
  const [y, m] = targetMonth.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();

  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${y}-${pad(m)}-${pad(day)}`;
    days.push({
      day,
      dateStr,
      label: `${day}`,
      fullDate: formatDisplayDate(dateStr),
      expense: 0,
      income: 0,
      count: 0,
      items: []
    });
  }

  transactions
    .filter((tx) => getMonthKey(tx.date) === targetMonth)
    .forEach((tx) => {
      const dayNum = Number(tx.date.split('-')[2]);
      const entry = days[dayNum - 1];
      if (!entry) return;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'expense') {
        entry.expense += amt;
        entry.count += 1;
        entry.items.push(tx);
      } else {
        entry.income += amt;
      }
    });

  let cumulative = 0;
  let peakDay = null;
  let activeDays = 0;

  days.forEach((d) => {
    cumulative += d.expense;
    d.cumulativeExpense = cumulative;
    if (d.expense > 0) {
      activeDays += 1;
      if (!peakDay || d.expense > peakDay.expense) {
        peakDay = d;
      }
    }
  });

  const currentKey = getCurrentMonthKey();
  const elapsedDays = targetMonth === currentKey ? Math.max(1, new Date().getDate()) : daysInMonth;
  const avgDaily = cumulative / elapsedDays;

  return {
    days,
    totalExpense: cumulative,
    avgDaily,
    peakDay,
    activeDays,
    daysInMonth
  };
};
