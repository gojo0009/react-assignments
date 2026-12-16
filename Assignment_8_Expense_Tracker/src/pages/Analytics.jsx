import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Download,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle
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
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { IncomeExpenseBarChart } from '../components/charts/IncomeExpenseBarChart';
import { DailyTrendLineChart } from '../components/charts/DailyTrendLineChart';
import { CategoryIcon } from '../components/CategoryIcon';

export const Analytics = () => {
  const {
    transactions,
    currency,
    monthlyBudget,
    selectedMonth,
    setSelectedMonth,
    notify
  } = useExpenses();

  const navigate = useNavigate();
  const [barMode, setBarMode] = useState('6months');

  const availableMonths = useMemo(() => getAvailableMonths(transactions), [transactions]);
  const monthLabel = formatMonthLabel(selectedMonth);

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

  const budgetUsedPct =
    monthlyBudget > 0 ? Math.round((summary.expense / monthlyBudget) * 100) : 0;

  const handleExportReport = () => {
    if (monthTransactions.length === 0) {
      notify(`No transactions in ${monthLabel} to export.`, 'info');
      return;
    }
    const count = exportTransactionsToCSV(
      monthTransactions,
      `spendflow-analytics-${selectedMonth}`,
      currency
    );
    notify(`Exported ${count} records for ${monthLabel} to CSV.`, 'success');
  };

  // Auto-computed insights for the selected month
  const insights = useMemo(() => {
    const items = [];
    if (summary.topCategory) {
      items.push({
        type: 'info',
        title: `Primary Spend Driver: ${summary.topCategory.category}`,
        detail: `${formatCurrency(summary.topCategory.amount, currency)} accounts for ${summary.topCategory.percentage}% of total spending in ${monthLabel}.`
      });
    }
    if (summary.income > 0) {
      items.push({
        type: summary.savingsRate >= 20 ? 'good' : 'warn',
        title:
          summary.savingsRate >= 20
            ? `Healthy Savings Rate (${summary.savingsRate}%)`
            : `Low Savings Buffer (${summary.savingsRate}%)`,
        detail:
          summary.netBalance >= 0
            ? `You retained ${formatCurrency(summary.netBalance, currency)} after covering all expenses.`
            : `Expenses exceeded income by ${formatCurrency(Math.abs(summary.netBalance), currency)} this month.`
      });
    }
    if (dailyTrend.peakDay) {
      items.push({
        type: 'warn',
        title: `Peak Spending Day: ${dailyTrend.peakDay.fullDate}`,
        detail: `Highest single-day outflow reached ${formatCurrency(dailyTrend.peakDay.expense, currency)} across ${dailyTrend.peakDay.count} ${dailyTrend.peakDay.count === 1 ? 'expense' : 'expenses'}.`
      });
    }
    if (monthlyBudget > 0) {
      items.push({
        type: budgetUsedPct > 100 ? 'warn' : 'good',
        title:
          budgetUsedPct > 100
            ? `Budget Exceeded (${budgetUsedPct}%)`
            : `Within Monthly Budget (${budgetUsedPct}%)`,
        detail:
          budgetUsedPct > 100
            ? `Spending is ${formatCurrency(summary.expense - monthlyBudget, currency)} above your target budget of ${formatCurrency(monthlyBudget, currency)}.`
            : `You have ${formatCurrency(monthlyBudget - summary.expense, currency)} remaining under your ${formatCurrency(monthlyBudget, currency)} budget.`
      });
    }
    return items;
  }, [summary, dailyTrend, monthlyBudget, budgetUsedPct, currency, monthLabel]);

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Monthly Summary &amp; Analytics</span>
            <span className="header-pill-badge">{monthLabel}</span>
          </h1>
          <p>
            Comprehensive visual breakdown of expenses by category, income vs expense velocity, and daily spending trends.
          </p>
        </div>

        <div className="header-actions-wrap">
          <div className="month-stepper" role="group" aria-label="Select analytics month">
            <button
              type="button"
              className="month-step-btn"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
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
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button type="button" onClick={handleExportReport} className="btn btn-primary">
            <Download size={15} />
            <span>Export {monthLabel} CSV</span>
          </button>
        </div>
      </div>

      {/* Executive Monthly Scorecard Strip */}
      <div className="analytics-scorecard-grid">
        <div className="score-tile">
          <span className="score-label">Total Income</span>
          <strong className="score-val metric-positive">
            {formatCurrency(summary.income, currency)}
          </strong>
          <span className="score-sub">{summary.incomeCount} inflows</span>
        </div>
        <div className="score-tile">
          <span className="score-label">Total Expense</span>
          <strong className="score-val metric-negative">
            {formatCurrency(summary.expense, currency)}
          </strong>
          <span className="score-sub">{summary.expenseCount} outflows</span>
        </div>
        <div className="score-tile">
          <span className="score-label">Net Savings</span>
          <strong className={`score-val ${summary.netBalance >= 0 ? 'metric-positive' : 'metric-negative'}`}>
            {formatCurrency(summary.netBalance, currency, { showSign: true })}
          </strong>
          <span className="score-sub">{summary.savingsRate}% savings rate</span>
        </div>
        <div className="score-tile">
          <span className="score-label">Active Spend Days</span>
          <strong className="score-val">
            {dailyTrend.activeDays} / {dailyTrend.daysInMonth}
          </strong>
          <span className="score-sub">
            Avg {formatCurrency(dailyTrend.avgDaily, currency, { decimals: 0 })}/day
          </span>
        </div>
      </div>

      {/* Line Chart: Daily Trend */}
      <DailyTrendLineChart
        trendData={dailyTrend}
        currency={currency}
        monthLabel={monthLabel}
        title="Per-Day Expenses Trend"
        subtitle={`Full daily spending curve with average benchmark for ${monthLabel}`}
      />

      {/* Pie & Bar Charts */}
      <div className="charts-grid-two">
        <CategoryPieChart
          data={categoryBreakdown}
          currency={currency}
          title="Category Expense Share"
          subtitle="Hover or click a slice to drill into transactions"
          onSelectCategory={(cat) =>
            navigate(
              `/transactions?type=expense&category=${encodeURIComponent(cat)}&month=${selectedMonth}`
            )
          }
        />

        <IncomeExpenseBarChart
          data={barSeries}
          currency={currency}
          mode={barMode}
          onModeChange={setBarMode}
          onSelectMonth={setSelectedMonth}
          title="Income vs Expense Comparison"
          subtitle={
            barMode === '6months'
              ? '6-month trajectory ending in ' + monthLabel
              : 'Weekly cashflow segments in ' + monthLabel
          }
        />
      </div>

      {/* Category Breakdown Table + Automated Insights */}
      <div className="analytics-bottom-grid">
        {/* Category Breakdown Table */}
        <div className="section-card">
          <div className="section-header-row">
            <div>
              <h3 className="section-title">Category Breakdown ({monthLabel})</h3>
              <p className="section-subtitle">
                Ranked expense categories with per-transaction averages
              </p>
            </div>
          </div>

          {categoryBreakdown.length > 0 ? (
            <div className="table-scroll-wrap">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Entries</th>
                    <th>Avg / Entry</th>
                    <th>Share</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryBreakdown.map((item) => (
                    <tr
                      key={item.category}
                      onClick={() =>
                        navigate(
                          `/transactions?type=expense&category=${encodeURIComponent(
                            item.category
                          )}&month=${selectedMonth}`
                        )
                      }
                      className="clickable-row"
                    >
                      <td>
                        <div className="table-cat-cell">
                          <span
                            className="table-cat-icon"
                            style={{ background: `rgba(${item.rgb}, 0.16)` }}
                          >
                            <CategoryIcon name={item.icon} size={14} color={item.color} />
                          </span>
                          <span>{item.category}</span>
                          <ArrowUpRight size={12} className="row-jump-icon" />
                        </div>
                      </td>
                      <td>{item.count}</td>
                      <td>{formatCurrency(item.amount / item.count, currency, { decimals: 0 })}</td>
                      <td>
                        <div className="table-share-cell">
                          <div className="table-share-track">
                            <div
                              className="table-share-fill"
                              style={{
                                width: `${Math.max(4, item.percentage)}%`,
                                background: item.color
                              }}
                            />
                          </div>
                          <span>{item.percentage.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {formatCurrency(item.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>
              No expenses logged for {monthLabel}.
            </p>
          )}
        </div>

        {/* Financial Insights Panel */}
        <div className="section-card">
          <div className="section-header-row">
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={16} color="#a5b4fc" />
                <span>Monthly Insights</span>
              </h3>
              <p className="section-subtitle">Automated takeaways from your recorded ledger</p>
            </div>
          </div>

          {insights.length > 0 ? (
            <div className="insights-list">
              {insights.map((ins, i) => (
                <div key={i} className={`insight-card insight-${ins.type}`}>
                  <div className="insight-icon">
                    {ins.type === 'good' ? (
                      <CheckCircle2 size={16} color="#34d399" />
                    ) : ins.type === 'warn' ? (
                      <AlertTriangle size={16} color="#fbbf24" />
                    ) : (
                      <Sparkles size={16} color="#a5b4fc" />
                    )}
                  </div>
                  <div>
                    <div className="insight-title">{ins.title}</div>
                    <p className="insight-detail">{ins.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Record transactions to generate personalized monthly financial insights.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
