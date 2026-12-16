import { ORDER_STATUSES, STATUS_CONFIG } from './statusConfig.js';

const pad = (n) => String(n).padStart(2, '0');

export const formatISODate = (dateObj) => {
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
};

export const getDatePresetRange = (preset) => {
  const end = new Date();
  end.setHours(12, 0, 0, 0);

  if (preset === 'all') {
    return { startDate: '', endDate: '' };
  }

  const days = preset === '7d' ? 6 : preset === '30d' ? 29 : 89;
  const start = new Date(end);
  start.setDate(start.getDate() - days);

  return {
    startDate: formatISODate(start),
    endDate: formatISODate(end)
  };
};

export const formatDisplayDate = (isoStr) => {
  if (!isoStr) return '—';
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatShortDate = (isoStr) => {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

export const formatMoney = (amount, currency = 'USD') => {
  const num = Number(amount) || 0;
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Math.round(num * 84));
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(num);
};

export const formatCompactMoney = (amount, currency = 'USD') => {
  const base = currency === 'INR' ? (Number(amount) || 0) * 84 : Number(amount) || 0;
  const sym = currency === 'INR' ? '₹' : '$';
  if (base >= 1_000_000) return `${sym}${(base / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (base >= 1_000) return `${sym}${(base / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${sym}${Math.round(base)}`;
};

/**
 * Filters orders by Date Range, Category, Status, and Search Keyword.
 */
export const filterOrders = (
  orders,
  { startDate = '', endDate = '', category = 'All', status = 'All', search = '' } = {}
) => {
  const q = search.trim().toLowerCase();

  return orders.filter((order) => {
    if (startDate && order.date < startDate) return false;
    if (endDate && order.date > endDate) return false;
    if (category && category !== 'All' && order.category !== category) return false;
    if (status && status !== 'All' && order.status !== status) return false;
    if (q) {
      const hay = `${order.id} ${order.customerName} ${order.customerEmail} ${order.productName} ${order.category} ${order.status} ${order.city}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
};

/**
 * Computes KPI summary cards: Revenue, Sales (units), Orders, and Customers
 * plus comparison deltas against the immediately preceding date period.
 */
export const computeKpiMetrics = (filteredOrders, allOrders = [], filters = {}) => {
  const nonCancelled = filteredOrders.filter((o) => o.status !== 'Cancelled');
  const revenue = nonCancelled.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  const grossVolume = filteredOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  const salesUnits = nonCancelled.reduce((sum, o) => sum + (Number(o.quantity) || 0), 0);
  const totalOrders = filteredOrders.length;

  const completedOrders = filteredOrders.filter((o) => o.status === 'Completed').length;
  const processingOrders = filteredOrders.filter((o) => o.status === 'Processing').length;
  const pendingOrders = filteredOrders.filter((o) => o.status === 'Pending').length;
  const cancelledOrders = filteredOrders.filter((o) => o.status === 'Cancelled').length;
  const completionRate = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

  const customerMap = {};
  filteredOrders.forEach((o) => {
    customerMap[o.customerId] = (customerMap[o.customerId] || 0) + 1;
  });
  const uniqueCustomers = Object.keys(customerMap).length;
  const repeatCustomers = Object.values(customerMap).filter((count) => count > 1).length;
  const avgOrderValue = nonCancelled.length > 0 ? Math.round(revenue / nonCancelled.length) : 0;

  // Previous-period comparison when both startDate and endDate are active
  let revenueDelta = null;
  let salesDelta = null;
  let ordersDelta = null;

  if (filters.startDate && filters.endDate) {
    const startMs = new Date(`${filters.startDate}T12:00:00`).getTime();
    const endMs = new Date(`${filters.endDate}T12:00:00`).getTime();
    const spanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);

    const prevEnd = new Date(startMs - 86400000);
    const prevStart = new Date(prevEnd.getTime() - (spanDays - 1) * 86400000);

    const prevFiltered = filterOrders(allOrders, {
      ...filters,
      startDate: formatISODate(prevStart),
      endDate: formatISODate(prevEnd)
    });

    const prevNonCancelled = prevFiltered.filter((o) => o.status !== 'Cancelled');
    const prevRev = prevNonCancelled.reduce((s, o) => s + (Number(o.amount) || 0), 0);
    const prevSales = prevNonCancelled.reduce((s, o) => s + (Number(o.quantity) || 0), 0);
    const prevOrders = prevFiltered.length;

    if (prevRev > 0) revenueDelta = Math.round(((revenue - prevRev) / prevRev) * 100);
    if (prevSales > 0) salesDelta = Math.round(((salesUnits - prevSales) / prevSales) * 100);
    if (prevOrders > 0) ordersDelta = Math.round(((totalOrders - prevOrders) / prevOrders) * 100);
  }

  return {
    revenue,
    grossVolume,
    salesUnits,
    totalOrders,
    completedOrders,
    processingOrders,
    pendingOrders,
    cancelledOrders,
    completionRate,
    uniqueCustomers,
    repeatCustomers,
    avgOrderValue,
    revenueDelta,
    salesDelta,
    ordersDelta
  };
};

/**
 * Builds chronologically sorted data points for the Recharts Revenue / Sales Trend Line Chart.
 */
export const computeTrendSeries = (filteredOrders) => {
  if (filteredOrders.length === 0) return [];

  const byDate = new Map();
  filteredOrders.forEach((order) => {
    const key = order.date;
    if (!byDate.has(key)) {
      byDate.set(key, {
        date: key,
        dateLabel: formatShortDate(key),
        fullDate: formatDisplayDate(key),
        revenue: 0,
        sales: 0,
        orders: 0
      });
    }
    const bucket = byDate.get(key);
    bucket.orders += 1;
    if (order.status !== 'Cancelled') {
      bucket.revenue += Number(order.amount) || 0;
      bucket.sales += Number(order.quantity) || 0;
    }
  });

  const sortedDaily = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));

  // If > 26 distinct days, roll up into weekly buckets so the LineChart stays clean & readable
  if (sortedDaily.length > 26) {
    const weekly = new Map();
    sortedDaily.forEach((day) => {
      const [y, m, d] = day.date.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const dayOfWeek = dt.getDay();
      const weekStart = new Date(dt);
      weekStart.setDate(dt.getDate() - dayOfWeek);
      const wkKey = formatISODate(weekStart);

      if (!weekly.has(wkKey)) {
        weekly.set(wkKey, {
          date: wkKey,
          dateLabel: `Wk ${formatShortDate(wkKey)}`,
          fullDate: `Week of ${formatDisplayDate(wkKey)}`,
          revenue: 0,
          sales: 0,
          orders: 0
        });
      }
      const w = weekly.get(wkKey);
      w.revenue += day.revenue;
      w.sales += day.sales;
      w.orders += day.orders;
    });
    return Array.from(weekly.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  return sortedDaily;
};

/**
 * Computes Order Status breakdown for the Recharts Pie Chart & status legend.
 */
export const computeOrderStatusDistribution = (filteredOrders) => {
  const total = filteredOrders.length;
  return ORDER_STATUSES.map((status) => {
    const matching = filteredOrders.filter((o) => o.status === status);
    const count = matching.length;
    const revenue = matching.reduce((s, o) => s + (Number(o.amount) || 0), 0);
    return {
      name: status,
      value: count,
      revenue,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: STATUS_CONFIG[status].color
    };
  });
};

/**
 * Aggregates customer directory analytics from filtered orders.
 */
export const computeCustomerSummaries = (filteredOrders) => {
  const map = new Map();
  filteredOrders.forEach((order) => {
    if (!map.has(order.customerId)) {
      map.set(order.customerId, {
        customerId: order.customerId,
        name: order.customerName,
        email: order.customerEmail,
        city: order.city,
        orderCount: 0,
        unitsBought: 0,
        totalSpent: 0,
        latestDate: order.date,
        latestStatus: order.status,
        categories: {}
      });
    }
    const c = map.get(order.customerId);
    c.orderCount += 1;
    if (order.status !== 'Cancelled') {
      c.totalSpent += Number(order.amount) || 0;
      c.unitsBought += Number(order.quantity) || 0;
    }
    c.categories[order.category] = (c.categories[order.category] || 0) + 1;
    if (order.date > c.latestDate) {
      c.latestDate = order.date;
      c.latestStatus = order.status;
    }
  });

  return Array.from(map.values())
    .map((c) => {
      const topCat = Object.entries(c.categories).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
      return { ...c, topCategory: topCat };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent);
};
