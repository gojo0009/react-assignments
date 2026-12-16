import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { computeMonthlySummary, formatMonthLabel, getMonthKey } from '../utils/analytics';
import { formatCurrency } from '../utils/currency';
import { TransactionForm } from '../components/TransactionForm';
import { TransactionItem } from '../components/TransactionItem';

export const AddTransaction = () => {
  const {
    transactions,
    currency,
    selectedMonth,
    setSelectedMonth,
    addTransaction,
    deleteTransaction
  } = useExpenses();

  const navigate = useNavigate();
  const [stayOnPage, setStayOnPage] = useState(true);

  const summary = useMemo(
    () => computeMonthlySummary(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const latestEntries = useMemo(() => transactions.slice(0, 5), [transactions]);

  const handleCreate = (data) => {
    addTransaction(data);
    setSelectedMonth(getMonthKey(data.date));
    if (!stayOnPage) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Record Income or Expense</span>
          </h1>
          <p>
            Log a new financial transaction with automatic localStorage persistence and instant chart updates.
          </p>
        </div>

        <Link to="/dashboard" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* 2-Column Layout: Controlled Form + Live Impact Sidebar */}
      <div className="add-page-grid">
        <div className="form-card" style={{ margin: 0, maxWidth: 'none' }}>
          <div className="form-card-top-bar">
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>
              Transaction Details
            </h2>
            <label className="stay-toggle-label">
              <input
                type="checkbox"
                checked={stayOnPage}
                onChange={(e) => setStayOnPage(e.target.checked)}
              />
              <span>Stay to add multiple entries</span>
            </label>
          </div>

          <TransactionForm currency={currency} onSubmit={handleCreate} />
        </div>

        {/* Right Side: Live Summary & Latest Activity */}
        <div className="add-page-aside">
          <div className="aside-summary-card">
            <div className="aside-card-header">
              <CheckCircle2 size={16} color="#34d399" />
              <span>{formatMonthLabel(selectedMonth)} Live Pulse</span>
            </div>

            <div className="aside-metric-list">
              <div className="aside-metric-row">
                <span>Monthly Income</span>
                <strong className="metric-positive">
                  {formatCurrency(summary.income, currency)}
                </strong>
              </div>
              <div className="aside-metric-row">
                <span>Monthly Expenses</span>
                <strong className="metric-negative">
                  {formatCurrency(summary.expense, currency)}
                </strong>
              </div>
              <div className="aside-metric-row total">
                <span>Net Balance</span>
                <strong className={summary.netBalance >= 0 ? 'metric-positive' : 'metric-negative'}>
                  {formatCurrency(summary.netBalance, currency, { showSign: true })}
                </strong>
              </div>
            </div>
          </div>

          <div className="aside-summary-card">
            <div className="aside-card-header">
              <Clock size={16} color="#a5b4fc" />
              <span>Recently Logged ({latestEntries.length})</span>
            </div>

            {latestEntries.length > 0 ? (
              <div className="tx-list compact">
                {latestEntries.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    currency={currency}
                    viewMode="list"
                    onDelete={(item) => deleteTransaction(item.id)}
                  />
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No transactions logged yet. Your newest entries will appear right here.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
