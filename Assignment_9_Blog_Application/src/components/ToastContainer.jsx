import React from 'react';
import { CheckCircle2, Info, Trash2, X } from 'lucide-react';
import { useBlogs } from '../context/BlogContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useBlogs();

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
            <button
              type="button"
              className="toast-close-btn"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
