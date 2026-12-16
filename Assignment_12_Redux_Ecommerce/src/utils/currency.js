export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1, locale: 'en-US', label: 'USD ($)' },
  INR: { code: 'INR', symbol: '₹', rate: 84, locale: 'en-IN', label: 'INR (₹)' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, locale: 'de-DE', label: 'EUR (€)' }
};

export const formatPrice = (usdAmount, currencyCode = 'USD') => {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = (Number(usdAmount) || 0) * cfg.rate;
  const formatted = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: currencyCode === 'INR' ? 0 : 2,
    maximumFractionDigits: currencyCode === 'INR' ? 0 : 2
  }).format(Math.abs(converted));
  const prefix = converted < 0 ? '-' : '';
  return `${prefix}${cfg.symbol}${formatted}`;
};

export const formatCategoryTitle = (cat = '') => {
  if (!cat || cat === 'all') return 'All Products';
  return cat
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
