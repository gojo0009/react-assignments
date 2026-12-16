import React from 'react';
import { CheckCircle2, Info, HeartOff, X } from 'lucide-react';
import { useMovies } from '../context/MovieContext';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useMovies();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'danger'
            ? HeartOff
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
