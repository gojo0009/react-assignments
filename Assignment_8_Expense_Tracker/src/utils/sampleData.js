// Generates realistic transactions anchored dynamically to the user's current month
// and the previous 5 months so Monthly Summary and all 3 charts have rich data immediately.

const pad = (n) => String(n).padStart(2, '0');

const makeDate = (year, monthIndex, day) => {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), daysInMonth);
  return `${year}-${pad(monthIndex + 1)}-${pad(safeDay)}`;
};

export const generateSampleTransactions = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed
  const todayDay = now.getDate();

  let seq = 1001;
  const createTx = (year, monthIndex, day, title, type, category, amount, paymentMethod, notes) => {
    const date = makeDate(year, monthIndex, day);
    return {
      id: `tx-${seq++}`,
      title,
      type,
      category,
      amount,
      date,
      paymentMethod,
      notes,
      createdAt: new Date(`${date}T10:30:00`).getTime() + seq
    };
  };

  const list = [];

  // Helper to scale a target day proportionally inside [1, todayDay] for the current month
  const currentMonthDay = (preferredDay) => {
    if (todayDay >= 15) return Math.min(preferredDay, todayDay);
    if (todayDay <= 3) return Math.min(preferredDay, todayDay);
    return Math.max(1, Math.min(todayDay, Math.round((preferredDay / 20) * todayDay)));
  };

  // --- CURRENT MONTH (Rich daily breakdown for Pie, Bar & Daily Trend Line charts) ---
  const curEntries = [
    [1, 'Monthly Software Dev Salary', 'income', 'Salary', 72000, 'Bank Transfer', 'Primary monthly salary credit'],
    [1, 'Apartment Monthly Rent', 'expense', 'Housing & Rent', 16500, 'Bank Transfer', '2BHK apartment monthly lease'],
    [2, 'Fresh Mart Weekly Groceries', 'expense', 'Food & Dining', 2450, 'UPI', 'Vegetables, dairy, staples & pantry'],
    [2, 'Metro Card Top-Up', 'expense', 'Transportation', 800, 'UPI', 'Monthly metro transit pass'],
    [3, 'Broadband & Fiber Internet', 'expense', 'Utilities & Bills', 1199, 'Credit Card', '300 Mbps high-speed fiber bill'],
    [4, 'Coffee & Working Lunch', 'expense', 'Food & Dining', 640, 'UPI', 'Cafe espresso and sandwich with team'],
    [5, 'Electricity Utility Bill', 'expense', 'Utilities & Bills', 2380, 'Net Banking', 'Monthly residential electricity charge'],
    [6, 'UI Design Freelance Milestone', 'income', 'Freelance', 14500, 'Bank Transfer', 'React dashboard landing page sprint'],
    [6, 'City Pharmacy & Vitamins', 'expense', 'Healthcare', 1120, 'Debit Card', 'Monthly supplements and prescription'],
    [7, 'Weekend Multiplex & Popcorn', 'expense', 'Entertainment', 1350, 'Credit Card', 'IMAX movie tickets with friends'],
    [8, 'Mechanical Keycaps & Desk Mat', 'expense', 'Shopping', 3290, 'Credit Card', 'Home office desk ergonomics upgrade'],
    [9, 'Fuel Station Petrol Refill', 'expense', 'Transportation', 2100, 'Credit Card', 'Full tank commute fuel'],
    [10, 'React Architecture Book & Course', 'expense', 'Education', 1899, 'Debit Card', 'Frontend system design handbook'],
    [11, 'Supermarket Restock & Fruits', 'expense', 'Food & Dining', 1980, 'UPI', 'Fresh produce, oats, and snacks'],
    [12, 'Cloud & Streaming Subscriptions', 'expense', 'Entertainment', 799, 'Credit Card', 'Music & OTT bundle renewal'],
    [13, 'Mutual Fund Dividend Credit', 'income', 'Investments', 3200, 'Bank Transfer', 'Quarterly equity index payout'],
    [13, 'Dinner at Spice Route Bistro', 'expense', 'Food & Dining', 1850, 'Credit Card', 'Family dinner celebration'],
    [14, 'Running Shoes & Activewear', 'expense', 'Shopping', 4200, 'Credit Card', 'Sports apparel seasonal sale'],
    [15, 'Dental Checkup & Scaling', 'expense', 'Healthcare', 1500, 'UPI', 'Semi-annual preventive dental visit'],
    [16, 'Cab Airport & City Commute', 'expense', 'Transportation', 960, 'UPI', 'Client meeting across town'],
    [16, 'Specialty Groceries & Bakery', 'expense', 'Food & Dining', 1240, 'UPI', 'Artisan bread, coffee beans, cheese']
  ];

  curEntries.forEach(([day, title, type, cat, amt, method, notes]) => {
    list.push(createTx(currentYear, currentMonth, currentMonthDay(day), title, type, cat, amt, method, notes));
  });

  // --- PREVIOUS 5 MONTHS (Realistic history for 6-Month Bar Chart & Month Switching) ---
  const historicalTemplates = [
    { offset: 1, salary: 72000, freelance: 11000, invest: 2400, rent: 16500, food: 9400, transport: 3800, shopping: 6100, util: 3600, health: 1800, ent: 2400, edu: 1500 },
    { offset: 2, salary: 70000, freelance: 18500, invest: 2800, rent: 16500, food: 8800, transport: 4200, shopping: 8900, util: 3450, health: 950, ent: 3100, edu: 2200 },
    { offset: 3, salary: 70000, freelance: 8000, invest: 1900, rent: 16500, food: 10200, transport: 3400, shopping: 4500, util: 3900, health: 2600, ent: 1950, edu: 1200 },
    { offset: 4, salary: 68000, freelance: 15000, invest: 2100, rent: 16000, food: 8950, transport: 3600, shopping: 7200, util: 3300, health: 1400, ent: 2700, edu: 3100 },
    { offset: 5, salary: 68000, freelance: 9500, invest: 1750, rent: 16000, food: 8100, transport: 3100, shopping: 5300, util: 3150, health: 1200, ent: 2100, edu: 900 }
  ];

  historicalTemplates.forEach((tpl) => {
    const d = new Date(currentYear, currentMonth - tpl.offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth();

    list.push(createTx(y, m, 1, 'Monthly Software Dev Salary', 'income', 'Salary', tpl.salary, 'Bank Transfer', 'Monthly payroll deposit'));
    list.push(createTx(y, m, 14, 'Freelance Frontend Retainer', 'income', 'Freelance', tpl.freelance, 'Bank Transfer', 'Client web application deliverables'));
    list.push(createTx(y, m, 22, 'Portfolio Returns & Interest', 'income', 'Investments', tpl.invest, 'Bank Transfer', 'Fixed deposit & index fund return'));

    list.push(createTx(y, m, 2, 'Apartment Monthly Rent', 'expense', 'Housing & Rent', tpl.rent, 'Bank Transfer', 'Monthly housing rent'));
    list.push(createTx(y, m, 5, 'Groceries & Dining Out', 'expense', 'Food & Dining', Math.round(tpl.food * 0.55), 'UPI', 'Supermarket & weekly meals'));
    list.push(createTx(y, m, 18, 'Restaurants & Food Delivery', 'expense', 'Food & Dining', Math.round(tpl.food * 0.45), 'Credit Card', 'Mid-month dining & groceries'));
    list.push(createTx(y, m, 7, 'Electricity & Broadband', 'expense', 'Utilities & Bills', tpl.util, 'Net Banking', 'Monthly utility bills'));
    list.push(createTx(y, m, 11, 'Commute, Fuel & Transit', 'expense', 'Transportation', tpl.transport, 'UPI', 'Daily commute & petrol'));
    list.push(createTx(y, m, 16, 'Retail & Online Shopping', 'expense', 'Shopping', tpl.shopping, 'Credit Card', 'Electronics & lifestyle purchases'));
    list.push(createTx(y, m, 20, 'Medical & Wellness', 'expense', 'Healthcare', tpl.health, 'Debit Card', 'Checkups & pharmacy'));
    list.push(createTx(y, m, 24, 'Movies, Music & Outings', 'expense', 'Entertainment', tpl.ent, 'Credit Card', 'Weekend leisure & streaming'));
    list.push(createTx(y, m, 26, 'Online Courses & Books', 'expense', 'Education', tpl.edu, 'Debit Card', 'Skill development resources'));
  });

  // Sort newest date first
  return list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
};
