import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Wallet,
  LayoutDashboard,
  ReceiptText,
  PlusCircle,
  BarChart3,
  Download,
  Menu,
  X
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { CURRENCIES } from '../utils/currency';
import { exportTransactionsToCSV } from '../utils/csvExport';

export const Navbar = ({ isMobileMenuOpen, onToggleMobileMenu }) => {
  const { transactions, currency, setCurrency, notify } = useExpenses();

  const handleQuickExport = () => {
    if (transactions.length === 0) {
      notify('No transactions available to export.', 'info');
      return;
    }
    const count = exportTransactionsToCSV(transactions, 'spendflow-all-transactions', currency);
    notify(`Exported ${count} transactions to CSV.`, 'success');
  };

  return (
    <header className="navbar">
      <div className="nav-left-group">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Brand */}
        <Link to="/dashboard" className="nav-brand">
          <div className="brand-icon">
            <Wallet size={21} strokeWidth={2.4} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-title">SpendFlow Pro</span>
            <span className="brand-sub">Expense Tracker</span>
          </div>
        </Link>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="nav-links" aria-label="Primary Navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={17} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/transactions"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <ReceiptText size={17} />
          <span>Transactions</span>
        </NavLink>

        <NavLink
          to="/add-expense"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <PlusCircle size={17} />
          <span>Add Entry</span>
        </NavLink>

        <NavLink
          to="/analytics"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <BarChart3 size={17} />
          <span>Analytics</span>
        </NavLink>
      </nav>

      {/* Right Controls: Currency Selector & Quick CSV Export */}
      <div className="nav-right-actions">
        <div className="currency-select-wrap" title="Select display currency">
          <select
            aria-label="Currency selector"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="currency-select"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleQuickExport}
          className="btn btn-secondary btn-sm nav-export-btn"
          title="Export all transactions as CSV"
        >
          <Download size={14} />
          <span>Export CSV</span>
        </button>
      </div>
    </header>
  );
};
