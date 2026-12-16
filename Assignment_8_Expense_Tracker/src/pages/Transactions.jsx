import React, { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { PlusCircle, ReceiptText, RotateCcw } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { getAvailableMonths, getMonthKey } from '../utils/analytics';
import { formatCurrency } from '../utils/currency';
import { exportTransactionsToCSV } from '../utils/csvExport';
import { FilterBar } from '../components/FilterBar';
import { TransactionItem } from '../components/TransactionItem';
import { TransactionForm } from '../components/TransactionForm';
import { Modal } from '../components/Modal';

export const Transactions = () => {
  const {
    transactions,
    currency,
    updateTransaction,
    deleteTransaction,
    notify
  } = useExpenses();

  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState('list');
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);

  // Sync filters live with URL query params for bookmarkable / deep-linkable views
  const searchQuery = searchParams.get('q') || '';
  const typeFilter = searchParams.get('type') || 'all';
  const categoryFilter = searchParams.get('category') || 'all';
  const monthFilter = searchParams.get('month') || 'all';
  const sortBy = searchParams.get('sort') || 'date-desc';

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || (key === 'sort' && value === 'date-desc')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    // Reset category if switching type makes current category invalid
    if (key === 'type') {
      next.delete('category');
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const availableMonths = useMemo(() => getAvailableMonths(transactions), [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) return false;
      if (q) {
        const hay = `${tx.title} ${tx.category} ${tx.notes || ''} ${tx.paymentMethod || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'date-desc':
        default:
          return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
      }
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, monthFilter, sortBy]);

  const filteredTotals = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else expense += Number(tx.amount) || 0;
    });
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const handleExportFiltered = () => {
    if (filteredTransactions.length === 0) {
      notify('No matching transactions to export.', 'info');
      return;
    }
    const suffix =
      categoryFilter !== 'all'
        ? categoryFilter.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        : monthFilter !== 'all'
          ? monthFilter
          : 'filtered';
    const count = exportTransactionsToCSV(
      filteredTransactions,
      `spendflow-${suffix}`,
      currency
    );
    notify(`Exported ${count} filtered transactions to CSV.`, 'success');
  };

  return (
    <div className="page-stack">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Transactions Ledger</span>
            <span className="header-pill-badge">{filteredTransactions.length} Shown</span>
          </h1>
          <p>
            Search, filter by category or month, sort cashflow records, and export filtered CSV reports.
          </p>
        </div>

        <Link to="/add-expense" className="btn btn-primary">
          <PlusCircle size={16} />
          <span>Add Transaction</span>
        </Link>
      </div>

      {/* Live Filtered Totals Strip */}
      <div className="filtered-summary-strip">
        <div className="filtered-stat">
          <span className="filtered-stat-label">Matching Records</span>
          <strong className="filtered-stat-val">{filteredTransactions.length}</strong>
        </div>
        <div className="filtered-stat">
          <span className="filtered-stat-label">Filtered Income</span>
          <strong className="filtered-stat-val metric-positive">
            {formatCurrency(filteredTotals.income, currency)}
          </strong>
        </div>
        <div className="filtered-stat">
          <span className="filtered-stat-label">Filtered Expense</span>
          <strong className="filtered-stat-val metric-negative">
            {formatCurrency(filteredTotals.expense, currency)}
          </strong>
        </div>
        <div className="filtered-stat">
          <span className="filtered-stat-label">Net Cashflow</span>
          <strong
            className={`filtered-stat-val ${
              filteredTotals.net >= 0 ? 'metric-positive' : 'metric-negative'
            }`}
          >
            {formatCurrency(filteredTotals.net, currency, { showSign: true })}
          </strong>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <FilterBar
        searchQuery={searchQuery}
        typeFilter={typeFilter}
        categoryFilter={categoryFilter}
        monthFilter={monthFilter}
        sortBy={sortBy}
        viewMode={viewMode}
        availableMonths={availableMonths}
        onSearchChange={(val) => updateParam('q', val)}
        onTypeChange={(val) => updateParam('type', val)}
        onCategoryChange={(val) => updateParam('category', val)}
        onMonthChange={(val) => updateParam('month', val)}
        onSortChange={(val) => updateParam('sort', val)}
        onViewModeChange={setViewMode}
        onClearFilters={clearAllFilters}
        onExportFiltered={handleExportFiltered}
        filteredCount={filteredTransactions.length}
      />

      {/* Transactions Listing */}
      {filteredTransactions.length > 0 ? (
        <div className={viewMode === 'card' ? 'tx-cards-grid' : 'tx-list'}>
          {filteredTransactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              currency={currency}
              viewMode={viewMode}
              onEdit={(item) => setEditingTx(item)}
              onDelete={(item) => setDeletingTx(item)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <ReceiptText size={28} />
          </div>
          <h3 className="empty-title">No Matching Transactions</h3>
          <p className="empty-desc">
            Try clearing active category/month filters or record a new transaction.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" onClick={clearAllFilters} className="btn btn-secondary btn-sm">
              <RotateCcw size={14} />
              <span>Reset All Filters</span>
            </button>
            <Link to="/add-expense" className="btn btn-primary btn-sm">
              <PlusCircle size={14} />
              <span>Add Entry</span>
            </Link>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingTx)}
        onClose={() => setEditingTx(null)}
        title="Edit Transaction"
        hideActions
        maxWidth="640px"
      >
        {editingTx && (
          <TransactionForm
            initialData={editingTx}
            currency={currency}
            compact
            onSubmit={(data) => {
              updateTransaction(editingTx.id, data);
              setEditingTx(null);
            }}
            onCancel={() => setEditingTx(null)}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        onConfirm={() => deletingTx && deleteTransaction(deletingTx.id)}
        title="Delete Transaction?"
        message={
          deletingTx
            ? `Delete "${deletingTx.title}" (${formatCurrency(
                deletingTx.amount,
                currency
              )}) from your ledger?`
            : ''
        }
        confirmText="Delete Entry"
        isDanger
      />
    </div>
  );
};
