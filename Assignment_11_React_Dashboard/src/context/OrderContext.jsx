import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { generateInitialOrders } from '../data/ordersData';
import { filterOrders, getDatePresetRange } from '../utils/dashboardAnalytics';

const OrderContext = createContext();

const STORAGE_KEYS = {
  ORDERS: 'orderflow_orders_v1',
  THEME: 'orderflow_theme_v1',
  CURRENCY: 'orderflow_currency_v1'
};

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return generateInitialOrders();
  });

  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [currency, setCurrencyState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENCY) || 'USD';
    } catch {
      return 'USD';
    }
  });

  const initialRange = useMemo(() => getDatePresetRange('30d'), []);

  const [filters, setFilters] = useState({
    preset: '30d',
    startDate: initialRange.startDate,
    endDate: initialRange.endDate,
    category: 'All',
    status: 'All',
    search: ''
  });

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeMode);
    } catch {}
  }, [themeMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    } catch {}
  }, [currency]);

  const showNotice = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'startDate' || key === 'endDate') {
        next.preset = 'custom';
      }
      return next;
    });
  }, []);

  const applyDatePreset = useCallback((preset) => {
    const range = getDatePresetRange(preset);
    setFilters((prev) => ({
      ...prev,
      preset,
      startDate: range.startDate,
      endDate: range.endDate
    }));
  }, []);

  const resetFilters = useCallback(() => {
    const range = getDatePresetRange('30d');
    setFilters({
      preset: '30d',
      startDate: range.startDate,
      endDate: range.endDate,
      category: 'All',
      status: 'All',
      search: ''
    });
  }, []);

  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      showNotice(`Order ${orderId} updated to ${newStatus}.`, 'info');
    },
    [showNotice]
  );

  const addOrder = useCallback(
    (orderInput) => {
      const nextNum = 2100 + orders.length + 1;
      const newOrder = {
        id: `ORD-${nextNum}`,
        customerId: `CUS-NEW-${nextNum}`,
        customerName: orderInput.customerName.trim(),
        customerEmail: orderInput.customerEmail.trim() || 'customer@example.com',
        city: orderInput.city.trim() || 'Mumbai',
        productName: orderInput.productName.trim(),
        category: orderInput.category,
        quantity: Math.max(1, Number(orderInput.quantity) || 1),
        unitPrice: Math.max(1, Number(orderInput.unitPrice) || 99),
        amount:
          (Math.max(1, Number(orderInput.quantity) || 1)) *
          (Math.max(1, Number(orderInput.unitPrice) || 99)),
        date: orderInput.date || new Date().toISOString().split('T')[0],
        status: orderInput.status || 'Pending',
        paymentMethod: orderInput.paymentMethod || 'Credit Card'
      };

      setOrders((prev) =>
        [newOrder, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      );
      showNotice(`Order ${newOrder.id} created (${newOrder.status}).`, 'success');
      return newOrder;
    },
    [orders.length, showNotice]
  );

  const resetDemoOrders = useCallback(() => {
    setOrders(generateInitialOrders());
    resetFilters();
    showNotice('Demo order dataset restored.', 'info');
  }, [resetFilters, showNotice]);

  const toggleThemeMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setCurrency = useCallback(
    (code) => {
      setCurrencyState(code);
      showNotice(`Currency switched to ${code}.`, 'info');
    },
    [showNotice]
  );

  const filteredOrders = useMemo(
    () => filterOrders(orders, filters),
    [orders, filters]
  );

  return (
    <OrderContext.Provider
      value={{
        orders,
        filteredOrders,
        filters,
        themeMode,
        currency,
        snackbar,
        updateFilter,
        applyDatePreset,
        resetFilters,
        updateOrderStatus,
        addOrder,
        resetDemoOrders,
        toggleThemeMode,
        setCurrency,
        showNotice,
        closeSnackbar
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return ctx;
};
