import React from 'react';
import { CheckCircle2, Info, Trash2, X, RotateCcw } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useExpenses();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'danger'
            ? Trash2
            : toast.type === 'info'
              ? Info
              : CheckCircle2;

        return (
          <div key={toast.id} className={`toast-item toast-${toast.type || 'success'}`}>
            <div className="toast-left">
              <Icon size={16} className="toast-icon" />
              <span className="toast-msg">{toast.message}</span>
            </div>

            <div className="toast-actions">
              {toast.action && (
                <button
                  type="button"
                  className="toast-undo-btn"
                  onClick={() => {
                    toast.action.onClick();
                    dismissToast(toast.id);
                  }}
                >
                  <RotateCcw size={12} />
                  <span>{toast.action.label}</span>
                </button>
              )}
              <button
                type="button"
                className="toast-close-btn"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
