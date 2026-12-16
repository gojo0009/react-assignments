import React, { useEffect } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  children,
  confirmText = 'Confirm',
  isDanger = false,
  isSubmitting = false,
  hideActions = false,
  maxWidth = '500px'
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="modal-content"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            {isDanger && <AlertTriangle size={20} color="#fda4af" />}
            <h3 className="modal-title">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="icon-close-btn"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {message && <div className="modal-body">{message}</div>}
        {children}

        {!hideActions && (
          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting}
              className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`}
            >
              {isSubmitting && <Loader2 size={15} className="spin-icon" />}
              <span>{isSubmitting ? 'Processing...' : confirmText}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
