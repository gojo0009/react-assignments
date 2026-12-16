export const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' }
};

export const formatCurrency = (amount, currencyCode = 'INR', options = {}) => {
  const numeric = Number(amount) || 0;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const { showSign = false, decimals = 2 } = options;

  const absVal = Math.abs(numeric);
  const formatted = new Intl.NumberFormat(currency.locale, {
    minimumFractionDigits: absVal % 1 === 0 && decimals === 2 ? 0 : decimals,
    maximumFractionDigits: decimals
  }).format(absVal);

  const prefix = numeric < 0 ? '-' : showSign && numeric > 0 ? '+' : '';
  return `${prefix}${currency.symbol}${formatted}`;
};

export const formatCompactCurrency = (amount, currencyCode = 'INR') => {
  const numeric = Number(amount) || 0;
  const currency = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const sign = numeric < 0 ? '-' : '';
  const absVal = Math.abs(numeric);

  if (absVal >= 1_000_000) {
    return `${sign}${currency.symbol}${(absVal / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (absVal >= 1_000) {
    return `${sign}${currency.symbol}${(absVal / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `${sign}${currency.symbol}${Math.round(absVal)}`;
};
