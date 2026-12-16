import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { generateSampleTransactions } from '../utils/sampleData';
import { getCurrentMonthKey } from '../utils/analytics';

const ExpenseContext = createContext();

const STORAGE_KEYS = {
  TRANSACTIONS: 'spendflow_transactions_v1',
  CURRENCY: 'spendflow_currency_v1',
  BUDGET: 'spendflow_monthly_budget_v1'
};

export const ExpenseProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.error('Failed to read transactions from localStorage:', err);
    }
    // First-time visit: load rich realistic sample transactions
    return generateSampleTransactions();
  });

  const [currency, setCurrencyState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENCY) || 'INR';
    } catch {
      return 'INR';
    }
  });

  const [monthlyBudget, setMonthlyBudgetState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BUDGET);
      const num = Number(saved);
      return Number.isFinite(num) && num > 0 ? num : 55000;
    } catch {
      return 55000;
    }
  });

  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());
  const [toasts, setToasts] = useState([]);
  const transactionsRef = useRef(transactions);

  useEffect(() => {
    transactionsRef.current = transactions;
  }, [transactions]);

  // Persist transactions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (err) {
      console.error('Failed to persist transactions to localStorage:', err);
    }
  }, [transactions]);

  // Persist currency
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    } catch (err) {
      console.error('Failed to persist currency:', err);
    }
  }, [currency]);

  // Persist monthly budget
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(monthlyBudget));
    } catch (err) {
      console.error('Failed to persist monthly budget:', err);
    }
  }, [monthlyBudget]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success', action = null) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, action }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, action ? 6000 : 3500);
  }, []);

  const addTransaction = useCallback(
    (data) => {
      const now = Date.now();
      const newTx = {
        id: `tx-${now}-${Math.random().toString(36).slice(2, 5)}`,
        title: data.title.trim(),
        type: data.type === 'income' ? 'income' : 'expense',
        category: data.category,
        amount: Math.round(Number(data.amount) * 100) / 100,
        date: data.date || new Date().toISOString().split('T')[0],
        paymentMethod: data.paymentMethod || 'UPI',
        notes: (data.notes || '').trim(),
        createdAt: now
      };

      setTransactions((prev) =>
        [newTx, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
      );
      notify(
        `${newTx.type === 'income' ? 'Income' : 'Expense'} "${newTx.title}" recorded.`,
        'success'
      );
      return newTx;
    },
    [notify]
  );

  const updateTransaction = useCallback(
    (id, updates) => {
      setTransactions((prev) =>
        prev
          .map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  ...updates,
                  title: updates.title !== undefined ? updates.title.trim() : tx.title,
                  amount:
                    updates.amount !== undefined
                      ? Math.round(Number(updates.amount) * 100) / 100
                      : tx.amount,
                  notes: updates.notes !== undefined ? updates.notes.trim() : tx.notes
                }
              : tx
          )
          .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
      );
      notify('Transaction updated successfully.', 'info');
    },
    [notify]
  );

  const restoreTransaction = useCallback(
    (tx) => {
      if (!tx) return;
      setTransactions((prev) => {
        if (prev.some((item) => item.id === tx.id)) return prev;
        return [tx, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
      });
      notify(`Restored "${tx.title}".`, 'success');
    },
    [notify]
  );

  const deleteTransaction = useCallback(
    (id) => {
      const target = transactionsRef.current.find((tx) => tx.id === id) || null;
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));

      if (target) {
        notify(`Deleted "${target.title}".`, 'danger', {
          label: 'Undo',
          onClick: () => restoreTransaction(target)
        });
      }
    },
    [notify, restoreTransaction]
  );

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    notify('All transactions cleared from localStorage.', 'info');
  }, [notify]);

  const loadSampleData = useCallback(() => {
    setTransactions(generateSampleTransactions());
    setSelectedMonth(getCurrentMonthKey());
    notify('Demo financial dataset loaded.', 'success');
  }, [notify]);

  const setCurrency = useCallback(
    (code) => {
      setCurrencyState(code);
      notify(`Display currency switched to ${code}.`, 'info');
    },
    [notify]
  );

  const setMonthlyBudget = useCallback(
    (amount) => {
      const val = Number(amount);
      if (Number.isFinite(val) && val > 0) {
        setMonthlyBudgetState(val);
        notify('Monthly expense budget updated.', 'success');
      }
    },
    [notify]
  );

  return (
    <ExpenseContext.Provider
      value={{
        transactions,
        currency,
        monthlyBudget,
        selectedMonth,
        toasts,
        setCurrency,
        setMonthlyBudget,
        setSelectedMonth,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        restoreTransaction,
        clearAllTransactions,
        loadSampleData,
        notify,
        dismissToast
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
};
