import React, { useState, useMemo } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  PlusCircle,
  BarChart3,
  Target,
  Database,
  Trash2,
  Pencil,
  Check
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { EXPENSE_CATEGORIES } from '../utils/categories';
import { computeMonthlySummary, formatMonthLabel } from '../utils/analytics';
import { formatCurrency } from '../utils/currency';
import { CategoryIcon } from './CategoryIcon';
import { Modal } from './Modal';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile = () => {} }) => {
  const {
    transactions,
    currency,
    monthlyBudget,
    setMonthlyBudget,
    selectedMonth,
    loadSampleData,
    clearAllTransactions
  } = useExpenses();
  const location = useLocation();

  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const monthSummary = useMemo(
    () => computeMonthlySummary(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const budgetUsedPct =
    monthlyBudget > 0 ? Math.round((monthSummary.expense / monthlyBudget) * 100) : 0;
  const isOverBudget = monthSummary.expense > monthlyBudget;

  // Count per expense category across all transactions for quick sidebar chips
  const categoryCounts = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        map[tx.category] = (map[tx.category] || 0) + 1;
      }
    });
    return map;
  }, [transactions]);

  const handleSaveBudget = (e) => {
    e.preventDefault();
    const val = Number(budgetDraft);
    if (Number.isFinite(val) && val > 0) {
      setMonthlyBudget(val);
      setIsEditingBudget(false);
    }
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Primary Views */}
        <div>
          <div className="sidebar-heading">Navigation</div>
          <div className="sidebar-menu">
            <NavLink
              to="/dashboard"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </div>
              <span className="sidebar-count">Overview</span>
            </NavLink>

            <NavLink
              to="/transactions"
              end
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `sidebar-link ${isActive && !location.search ? 'active' : ''}`
              }
            >
              <div className="sidebar-link-left">
                <ReceiptText size={16} />
                <span>All Transactions</span>
              </div>
              <span className="sidebar-count">{transactions.length}</span>
            </NavLink>

            <NavLink
              to="/add-expense"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <PlusCircle size={16} />
                <span>Add Entry</span>
              </div>
            </NavLink>

            <NavLink
              to="/analytics"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <BarChart3 size={16} />
                <span>Analytics & Charts</span>
              </div>
            </NavLink>
          </div>
        </div>

        {/* Monthly Budget Pulse Card */}
        <div className={`sidebar-budget-card ${isOverBudget ? 'over-budget' : ''}`}>
          <div className="budget-card-top">
            <div className="budget-title-row">
              <Target size={15} color={isOverBudget ? '#fb7185' : '#34d399'} />
              <span>Monthly Budget</span>
            </div>
            {!isEditingBudget && (
              <button
                type="button"
                className="budget-edit-btn"
                onClick={() => {
                  setBudgetDraft(String(monthlyBudget));
                  setIsEditingBudget(true);
                }}
                title="Edit monthly budget goal"
                aria-label="Edit monthly budget goal"
              >
                <Pencil size={12} />
              </button>
            )}
          </div>

          <div className="budget-month-caption">{formatMonthLabel(selectedMonth)}</div>

          {isEditingBudget ? (
            <form onSubmit={handleSaveBudget} className="budget-edit-form">
              <input
                type="number"
                min="1"
                step="100"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
                className="budget-input"
                autoFocus
              />
              <button type="submit" className="budget-save-btn" aria-label="Save budget">
                <Check size={14} />
              </button>
            </form>
          ) : (
            <>
              <div className="budget-numbers">
                <strong>{formatCurrency(monthSummary.expense, currency, { decimals: 0 })}</strong>
                <span> / {formatCurrency(monthlyBudget, currency, { decimals: 0 })}</span>
              </div>

              <div className="budget-bar-track">
                <div
                  className="budget-bar-fill"
                  style={{
                    width: `${Math.min(100, budgetUsedPct)}%`,
                    background: isOverBudget
                      ? '#f43f5e'
                      : budgetUsedPct > 80
                        ? '#f59e0b'
                        : '#10b981'
                  }}
                />
              </div>

              <div className="budget-status-text">
                {isOverBudget ? (
                  <span style={{ color: '#fda4af' }}>
                    Over budget by {formatCurrency(monthSummary.expense - monthlyBudget, currency, { decimals: 0 })}
                  </span>
                ) : (
                  <span>
                    {budgetUsedPct}% used &bull;{' '}
                    {formatCurrency(Math.max(0, monthlyBudget - monthSummary.expense), currency, {
                      decimals: 0
                    })}{' '}
                    left
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Quick Expense Category Filters */}
        <div>
          <div className="sidebar-heading">Expense Categories</div>
          <div className="sidebar-menu">
            {EXPENSE_CATEGORIES.slice(0, 7).map((cat) => {
              const activeCat = new URLSearchParams(location.search).get('category');
              const isActive = location.pathname === '/transactions' && activeCat === cat.name;
              return (
                <Link
                  key={cat.name}
                  to={`/transactions?type=expense&category=${encodeURIComponent(cat.name)}`}
                  onClick={onCloseMobile}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <div className="sidebar-link-left">
                    <CategoryIcon name={cat.icon} size={15} color={cat.color} />
                    <span>{cat.name}</span>
                  </div>
                  <span className="sidebar-count">{categoryCounts[cat.name] || 0}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* LocalStorage Utilities */}
        <div className="sidebar-footer-tools">
          <div className="sidebar-heading">LocalStorage Data</div>
          <div className="sidebar-data-actions">
            <button
              type="button"
              onClick={() => {
                loadSampleData();
                onCloseMobile();
              }}
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'flex-start' }}
            >
              <Database size={14} color="#818cf8" />
              <span>Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="btn btn-danger btn-sm"
              style={{ width: '100%', justifyContent: 'flex-start' }}
              disabled={transactions.length === 0}
            >
              <Trash2 size={14} />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>
      </aside>

      <Modal
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={clearAllTransactions}
        title="Clear All Transactions?"
        message="This will remove every recorded income and expense entry from localStorage. You can reload the sample dataset anytime."
        confirmText="Yes, Clear All"
        isDanger
      />
    </>
  );
};
