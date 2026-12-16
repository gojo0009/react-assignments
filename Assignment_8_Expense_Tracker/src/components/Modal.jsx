import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  children,
  confirmText = 'Confirm',
  isDanger = false,
  hideActions = false,
  maxWidth = '520px'
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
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
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (onConfirm) onConfirm();
                onClose();
              }}
              className={`btn ${isDanger ? 'btn-danger' : 'btn-primary'}`}
            >
              {confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
