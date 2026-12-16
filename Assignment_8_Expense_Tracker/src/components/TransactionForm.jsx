import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, Sparkles, Save, PlusCircle } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS
} from '../utils/categories';
import { CURRENCIES } from '../utils/currency';
import { CategoryIcon } from './CategoryIcon';

const QUICK_PRESETS = [
  { label: 'Coffee & Lunch', type: 'expense', category: 'Food & Dining', amount: 450, paymentMethod: 'UPI', notes: 'Working day lunch & coffee' },
  { label: 'Weekly Groceries', type: 'expense', category: 'Food & Dining', amount: 2200, paymentMethod: 'UPI', notes: 'Fresh vegetables, dairy & staples' },
  { label: 'Petrol / Transit', type: 'expense', category: 'Transportation', amount: 1500, paymentMethod: 'Credit Card', notes: 'Monthly fuel refill' },
  { label: 'Electricity Bill', type: 'expense', category: 'Utilities & Bills', amount: 2150, paymentMethod: 'Net Banking', notes: 'Monthly utility invoice' },
  { label: 'Freelance Sprint', type: 'income', category: 'Freelance', amount: 12000, paymentMethod: 'Bank Transfer', notes: 'Client frontend milestone payout' }
];

const getTodayStr = () => new Date().toISOString().split('T')[0];

export const TransactionForm = ({
  initialData = null,
  currency = 'INR',
  onSubmit,
  onCancel = null,
  submitLabel = null,
  compact = false
}) => {
  const isEdit = Boolean(initialData);
  const currencySymbol = CURRENCIES[currency]?.symbol || '₹';

  const [type, setType] = useState(initialData?.type || 'expense');
  const [title, setTitle] = useState(initialData?.title || '');
  const [amount, setAmount] = useState(initialData ? String(initialData.amount) : '');
  const [category, setCategory] = useState(
    initialData?.category || (initialData?.type === 'income' ? 'Salary' : 'Food & Dining')
  );
  const [date, setDate] = useState(initialData?.date || getTodayStr());
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'UPI');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [errors, setErrors] = useState({});

  const availableCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // Keep category aligned when switching between expense and income
  useEffect(() => {
    const valid = availableCategories.some((c) => c.name === category);
    if (!valid) {
      setCategory(availableCategories[0].name);
    }
  }, [type, availableCategories, category]);

  const validate = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 2) {
      nextErrors.title = 'Enter a descriptive title (at least 2 characters).';
    }
    const numAmt = Number(amount);
    if (!amount || !Number.isFinite(numAmt) || numAmt <= 0) {
      nextErrors.amount = 'Enter a valid positive amount greater than 0.';
    } else if (numAmt > 100_000_000) {
      nextErrors.amount = 'Amount exceeds maximum supported limit.';
    }
    if (!date) {
      nextErrors.date = 'Select a valid transaction date.';
    }
    if (!category) {
      nextErrors.category = 'Select a category.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleApplyPreset = (preset) => {
    setType(preset.type);
    setTitle(preset.label);
    setAmount(String(preset.amount));
    setCategory(preset.category);
    setPaymentMethod(preset.paymentMethod);
    setNotes(preset.notes);
    setDate(getTodayStr());
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      type,
      amount: Number(amount),
      category,
      date,
      paymentMethod,
      notes: notes.trim()
    });

    if (!isEdit) {
      setTitle('');
      setAmount('');
      setNotes('');
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="tx-form" noValidate>
      {/* Quick Presets (Add mode only) */}
      {!isEdit && !compact && (
        <div className="preset-bar">
          <div className="preset-label">
            <Sparkles size={13} color="#a5b4fc" />
            <span>Quick Fill Presets:</span>
          </div>
          <div className="preset-chips">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-chip"
                onClick={() => handleApplyPreset(preset)}
              >
                <span>{preset.label}</span>
                <span
                  className={preset.type === 'income' ? 'metric-positive' : 'metric-negative'}
                >
                  {preset.type === 'income' ? '+' : '-'}
                  {currencySymbol}
                  {preset.amount}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Transaction Type Switcher */}
      <div className="type-toggle-grid" role="radiogroup" aria-label="Transaction type">
        <button
          type="button"
          className={`type-toggle-btn expense ${type === 'expense' ? 'active' : ''}`}
          onClick={() => setType('expense')}
          aria-pressed={type === 'expense'}
        >
          <ArrowUpRight size={17} />
          <div>
            <div className="type-toggle-title">Expense</div>
            <div className="type-toggle-sub">Money spent / outflow</div>
          </div>
        </button>

        <button
          type="button"
          className={`type-toggle-btn income ${type === 'income' ? 'active' : ''}`}
          onClick={() => setType('income')}
          aria-pressed={type === 'income'}
        >
          <ArrowDownLeft size={17} />
          <div>
            <div className="type-toggle-title">Income</div>
            <div className="type-toggle-sub">Salary, freelance / inflow</div>
          </div>
        </button>
      </div>

      {/* Main Fields */}
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="tx-title" className="form-label">
            Title / Description *
          </label>
          <input
            id="tx-title"
            type="text"
            className={`form-control ${errors.title ? 'input-error' : ''}`}
            placeholder={
              type === 'income' ? 'e.g., Monthly Salary or Client Project' : 'e.g., Grocery Run or Fiber Internet Bill'
            }
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
            }}
          />
          {errors.title && <span className="form-error">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="tx-amount" className="form-label">
            Amount ({currencySymbol}) *
          </label>
          <div className="amount-input-wrap">
            <span className="amount-prefix">{currencySymbol}</span>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              className={`form-control amount-control ${errors.amount ? 'input-error' : ''}`}
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
              }}
            />
          </div>
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="tx-date" className="form-label">
            Date *
          </label>
          <input
            id="tx-date"
            type="date"
            className={`form-control ${errors.date ? 'input-error' : ''}`}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
            }}
          />
          {errors.date && <span className="form-error">{errors.date}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="tx-method" className="form-label">
            Payment Method
          </label>
          <select
            id="tx-method"
            className="form-control"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>

        {/* Visual Category Selector Grid */}
        <div className="form-group col-span-2">
          <label className="form-label">Category *</label>
          <div className="category-pill-grid">
            {availableCategories.map((cat) => {
              const selected = category === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  className={`category-select-pill ${selected ? 'selected' : ''}`}
                  style={{
                    '--cat-color': cat.color,
                    '--cat-rgb': cat.rgb
                  }}
                  onClick={() => setCategory(cat.name)}
                >
                  <CategoryIcon name={cat.icon} size={15} color={selected ? '#ffffff' : cat.color} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group col-span-2">
          <label htmlFor="tx-notes" className="form-label">
            Notes (Optional)
          </label>
          <textarea
            id="tx-notes"
            className="form-control"
            style={{ minHeight: compact ? '72px' : '94px' }}
            placeholder="Add receipt references, merchant details, or reimbursement notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      {/* Form Footer Buttons */}
      <div className="form-actions-row">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={`btn ${type === 'income' ? 'btn-emerald' : 'btn-primary'}`}
        >
          {isEdit ? <Save size={16} /> : <PlusCircle size={16} />}
          <span>
            {submitLabel ||
              (isEdit
                ? 'Save Changes'
                : type === 'income'
                  ? 'Record Income'
                  : 'Record Expense')}
          </span>
        </button>
      </div>
    </form>
  );
};
