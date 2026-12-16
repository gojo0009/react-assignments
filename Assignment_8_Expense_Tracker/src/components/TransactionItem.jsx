import React from 'react';
import { Calendar, CreditCard, Pencil, Trash2 } from 'lucide-react';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency } from '../utils/currency';
import { formatDisplayDate } from '../utils/analytics';
import { CategoryIcon } from './CategoryIcon';

export const TransactionItem = ({
  transaction,
  currency = 'INR',
  viewMode = 'list', // 'list' | 'card'
  onEdit,
  onDelete
}) => {
  const meta = getCategoryMeta(transaction.category, transaction.type);
  const isIncome = transaction.type === 'income';
  const signedAmount = isIncome ? transaction.amount : -Math.abs(transaction.amount);

  if (viewMode === 'card') {
    return (
      <div className="tx-card">
        <div className="tx-card-top">
          <div className="tx-cat-badge-wrap">
            <div
              className="tx-icon-circle"
              style={{
                background: `rgba(${meta.rgb}, 0.16)`,
                border: `1px solid rgba(${meta.rgb}, 0.35)`
              }}
            >
              <CategoryIcon name={meta.icon} size={18} color={meta.color} />
            </div>
            <div>
              <h4 className="tx-title">{transaction.title}</h4>
              <span
                className="tx-category-pill"
                style={{
                  background: `rgba(${meta.rgb}, 0.14)`,
                  color: meta.color,
                  borderColor: `rgba(${meta.rgb}, 0.3)`
                }}
              >
                {transaction.category}
              </span>
            </div>
          </div>

          <div className={`tx-amount ${isIncome ? 'income' : 'expense'}`}>
            {formatCurrency(signedAmount, currency, { showSign: true })}
          </div>
        </div>

        {transaction.notes && <p className="tx-notes">{transaction.notes}</p>}

        <div className="tx-card-footer">
          <div className="tx-meta-inline">
            <span className="tx-meta-chip">
              <Calendar size={12} />
              {formatDisplayDate(transaction.date)}
            </span>
            <span className="tx-meta-chip">
              <CreditCard size={12} />
              {transaction.paymentMethod || 'UPI'}
            </span>
          </div>

          <div className="tx-row-actions">
            {onEdit && (
              <button
                type="button"
                className="icon-action-btn"
                onClick={() => onEdit(transaction)}
                title="Edit transaction"
                aria-label={`Edit ${transaction.title}`}
              >
                <Pencil size={14} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="icon-action-btn danger"
                onClick={() => onDelete(transaction)}
                title="Delete transaction"
                aria-label={`Delete ${transaction.title}`}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Default: sleek responsive list row
  return (
    <div className="tx-row">
      <div className="tx-row-main">
        <div
          className="tx-icon-circle"
          style={{
            background: `rgba(${meta.rgb}, 0.15)`,
            border: `1px solid rgba(${meta.rgb}, 0.35)`
          }}
        >
          <CategoryIcon name={meta.icon} size={18} color={meta.color} />
        </div>

        <div className="tx-row-info">
          <div className="tx-row-title-line">
            <span className="tx-title">{transaction.title}</span>
            <span
              className="tx-category-pill"
              style={{
                background: `rgba(${meta.rgb}, 0.14)`,
                color: meta.color,
                borderColor: `rgba(${meta.rgb}, 0.3)`
              }}
            >
              {transaction.category}
            </span>
          </div>
          <div className="tx-row-sub">
            <span>{formatDisplayDate(transaction.date)}</span>
            <span>&bull;</span>
            <span>{transaction.paymentMethod || 'UPI'}</span>
            {transaction.notes && (
              <>
                <span className="tx-notes-sep">&bull;</span>
                <span className="tx-notes-inline">{transaction.notes}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="tx-row-right">
        <div className={`tx-amount ${isIncome ? 'income' : 'expense'}`}>
          {formatCurrency(signedAmount, currency, { showSign: true })}
        </div>

        <div className="tx-row-actions">
          {onEdit && (
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => onEdit(transaction)}
              title="Edit transaction"
              aria-label={`Edit ${transaction.title}`}
            >
              <Pencil size={14} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="icon-action-btn danger"
              onClick={() => onDelete(transaction)}
              title="Delete transaction"
              aria-label={`Delete ${transaction.title}`}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
