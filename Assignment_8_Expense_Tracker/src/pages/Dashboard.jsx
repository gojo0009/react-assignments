import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Flame,
  PlusCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  ReceiptText
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  computeMonthlySummary,
  computeCategoryBreakdown,
  computeIncomeVsExpenseSeries,
  computeDailyExpenseTrend,
  formatMonthLabel,
  getAvailableMonths,
  getMonthKey,
  shiftMonthKey
} from '../utils/analytics';
import { formatCurrency } from '../utils/currency';
import { exportTransactionsToCSV } from '../utils/csvExport';
import { StatCard } from '../components/StatCard';
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { IncomeExpenseBarChart } from '../components/charts/IncomeExpenseBarChart';
import { DailyTrendLineChart } from '../components/charts/DailyTrendLineChart';
import { TransactionItem } from '../components/TransactionItem';
import { TransactionForm } from '../components/TransactionForm';
import { Modal } from '../components/Modal';

export const Dashboard = () => {
  const {
    transactions,
    currency,
    monthlyBudget,
    selectedMonth,
    setSelectedMonth,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    notify
  } = useExpenses();

  const navigate = useNavigate();

  const [barMode, setBarMode] = useState('6months');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);

  const availableMonths = useMemo(() => getAvailableMonths(transactions), [transactions]);

  const monthTransactions = useMemo(
    () => transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth),
    [transactions, selectedMonth]
  );

  const summary = useMemo(
    () => computeMonthlySummary(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const barSeries = useMemo(
    () => computeIncomeVsExpenseSeries(transactions, selectedMonth, barMode),
    [transactions, selectedMonth, barMode]
  );

  const dailyTrend = useMemo(
    () => computeDailyExpenseTrend(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const monthLabel = formatMonthLabel(selectedMonth);
  const budgetPct = monthlyBudget > 0 ? (summary.expense / monthlyBudget) * 100 : 0;
  const recentTransactions = monthTransactions.slice(0, 6);

  const handleExportMonth = () => {
    if (monthTransactions.length === 0) {
      notify(`No transactions recorded in ${monthLabel} to export.`, 'info');
      return;
    }
    const count = exportTransactionsToCSV(
      monthTransactions,
      `spendflow-${selectedMonth}`,
      currency
    );
    notify(`Exported ${count} transactions for ${monthLabel} to CSV.`, 'success');
  };

  const handleSelectCategoryFromPie = (categoryName) => {
    navigate(
      `/transactions?type=expense&category=${encodeURIComponent(categoryName)}&month=${selectedMonth}`
    );
  };

  return (
    <div className="page-stack">
      {/* Page Header with Month Switcher & Quick Actions */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Expense Dashboard</span>
            <span className="header-pill-badge">Monthly Summary</span>
          </h1>
          <p>
            Track cashflow, analyze category spending, and monitor daily trends for{' '}
            <strong>{monthLabel}</strong>.
          </p>
        </div>

        <div className="header-actions-wrap">
          {/* Month Switcher Control */}
          <div className="month-stepper" role="group" aria-label="Select month">
            <button
              type="button"
              className="month-step-btn"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
              title="Previous month"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <div className="month-select-inline">
              <Calendar size={14} color="#a5b4fc" />
              <select
                aria-label="Selected month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {availableMonths.map((mk) => (
                  <option key={mk} value={mk}>
                    {formatMonthLabel(mk)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="month-step-btn"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
              title="Next month"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportMonth}
            className="btn btn-secondary"
            title="Export this month's transactions as CSV"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="btn btn-primary"
          >
            <PlusCircle size={16} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Monthly Summary Metric Cards */}
      <div className="stats-grid">
        <StatCard
          title="Net Monthly Balance"
          value={formatCurrency(summary.netBalance, currency, { showSign: true, decimals: 0 })}
          valueColor={summary.netBalance >= 0 ? '#6ee7b7' : '#fda4af'}
          subtext={
            summary.income > 0
              ? `${summary.savingsRate}% monthly savings rate`
              : `${summary.transactionCount} records this month`
          }
          icon={Wallet}
          color={summary.netBalance >= 0 ? '99, 102, 241' : '244, 63, 94'}
          percentage={summary.income > 0 ? Math.max(0, summary.savingsRate) : 0}
        />

        <StatCard
          title="Monthly Income"
          value={formatCurrency(summary.income, currency, { decimals: 0 })}
          valueColor="#34d399"
          subtext={`${summary.incomeCount} income ${summary.incomeCount === 1 ? 'entry' : 'entries'}`}
          icon={TrendingUp}
          color="16, 185, 129"
          percentage={
            summary.income + summary.expense > 0
              ? (summary.income / (summary.income + summary.expense)) * 100
              : 0
          }
          trend={
            summary.incomeChangePct !== null
              ? { value: summary.incomeChangePct, label: 'vs prev mo' }
              : null
          }
        />

        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(summary.expense, currency, { decimals: 0 })}
          valueColor="#fb7185"
          subtext={`${summary.expenseCount} expenses • ${Math.round(budgetPct)}% of budget`}
          icon={TrendingDown}
          color="244, 63, 94"
          percentage={Math.min(100, budgetPct)}
          trend={
            summary.expenseChangePct !== null
              ? {
                  value: summary.expenseChangePct,
                  label: 'vs prev mo',
                  invertSentiment: true
                }
              : null
          }
        />

        <StatCard
          title="Avg. Daily Expense"
          value={formatCurrency(summary.avgDailySpend, currency, { decimals: 0 })}
          subtext={
            summary.topCategory
              ? `Top: ${summary.topCategory.category} (${summary.topCategory.percentage}%)`
              : 'No expenses logged yet'
          }
          icon={Flame}
          color="6, 182, 212"
          percentage={summary.topCategory ? summary.topCategory.percentage : 0}
        />
      </div>

      {/* Primary Charts Row: Pie Chart & Income vs Expense Bar Chart */}
      <div className="charts-grid-two">
        <CategoryPieChart
          data={categoryBreakdown}
          currency={currency}
          title="Expenses by Category"
          subtitle={`Click any category slice to filter ${monthLabel} expenses`}
          onSelectCategory={handleSelectCategoryFromPie}
        />

        <IncomeExpenseBarChart
          data={barSeries}
          currency={currency}
          mode={barMode}
          onModeChange={setBarMode}
          onSelectMonth={setSelectedMonth}
          title="Income vs Expense"
          subtitle={
            barMode === '6months'
              ? 'Trailing 6-month cashflow comparison'
              : `Weekly breakdown for ${monthLabel}`
          }
        />
      </div>

      {/* Full-Width Daily Expense Trend Line Chart */}
      <DailyTrendLineChart
        trendData={dailyTrend}
        currency={currency}
        monthLabel={monthLabel}
        title="Per-Day Expenses Trend"
        subtitle={`Daily expenditure curve across ${dailyTrend.daysInMonth} days of ${monthLabel}`}
      />

      {/* Recent Transactions Section */}
      <section className="section-card">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">Recent Transactions ({monthLabel})</h2>
            <p className="section-subtitle">
              Showing {recentTransactions.length} of {monthTransactions.length} entries recorded this month
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to={`/transactions?month=${selectedMonth}`} className="btn btn-secondary btn-sm">
              <span>Explore All ({monthTransactions.length})</span>
              <ArrowRight size={14} />
            </Link>
            <Link to="/analytics" className="btn btn-secondary btn-sm">
              <span>Deep Analytics</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="tx-list">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                currency={currency}
                viewMode="list"
                onEdit={(item) => setEditingTx(item)}
                onDelete={(item) => setDeletingTx(item)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '3rem 1.5rem' }}>
            <div className="empty-icon">
              <ReceiptText size={28} />
            </div>
            <h3 className="empty-title">No entries for {monthLabel}</h3>
            <p className="empty-desc">
              Record an income or expense entry to immediately populate your monthly summary and live charts.
            </p>
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="btn btn-primary btn-sm"
            >
              <PlusCircle size={15} />
              <span>Add First Transaction</span>
            </button>
          </div>
        )}
      </section>

      {/* Quick Add Transaction Modal */}
      <Modal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Add New Transaction"
        hideActions
        maxWidth="640px"
      >
        <TransactionForm
          currency={currency}
          compact
          onSubmit={(data) => {
            addTransaction(data);
            setSelectedMonth(getMonthKey(data.date));
            setQuickAddOpen(false);
          }}
          onCancel={() => setQuickAddOpen(false)}
        />
      </Modal>

      {/* Edit Transaction Modal */}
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
            ? `Are you sure you want to delete "${deletingTx.title}" (${formatCurrency(
                deletingTx.amount,
                currency
              )})? You can still undo immediately via the notification toast.`
            : ''
        }
        confirmText="Delete Entry"
        isDanger
      />
    </div>
  );
};
