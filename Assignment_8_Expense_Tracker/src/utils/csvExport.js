const escapeCSVCell = (value) => {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Protect against spreadsheet formula injection for text values
  if (/^[=+\-@\t\r]/.test(str) && isNaN(Number(str))) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const triggerDownload = (csvContent, filename) => {
  // Include UTF-8 BOM for clean Excel compatibility with currency symbols
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const exportTransactionsToCSV = (transactions, filenamePrefix = 'spendflow-transactions', currencyCode = 'INR') => {
  const headers = [
    'ID',
    'Date',
    'Title',
    'Type',
    'Category',
    'Amount',
    'Currency',
    'Payment Method',
    'Notes'
  ];

  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    tx.title,
    tx.type === 'income' ? 'Income' : 'Expense',
    tx.category,
    tx.type === 'income' ? Number(tx.amount).toFixed(2) : (-Math.abs(Number(tx.amount))).toFixed(2),
    currencyCode,
    tx.paymentMethod || 'UPI',
    tx.notes || ''
  ]);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  const summaryRows = [
    [],
    ['SUMMARY', '', '', '', '', '', '', '', ''],
    ['Total Records', transactions.length, '', 'Total Income', totalIncome.toFixed(2), 'Total Expense', totalExpense.toFixed(2), 'Net Balance', (totalIncome - totalExpense).toFixed(2)]
  ];

  const lines = [
    headers.map(escapeCSVCell).join(','),
    ...rows.map((r) => r.map(escapeCSVCell).join(',')),
    ...summaryRows.map((r) => r.map(escapeCSVCell).join(','))
  ];

  const stamp = new Date().toISOString().split('T')[0];
  triggerDownload(lines.join('\r\n'), `${filenamePrefix}-${stamp}.csv`);
  return transactions.length;
};
