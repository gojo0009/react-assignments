import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Activity, X, Trash2, Database } from 'lucide-react';
import {
  getTelemetrySnapshot,
  subscribeTelemetry,
  clearTelemetryLogs
} from '../store/middleware/actionTelemetry';
import { selectTotalProducts } from '../store/slices/productsSlice';
import { selectCartItemCount } from '../store/selectors/cartSelectors';
import { selectOrderHistory } from '../store/slices/ordersSlice';

export const ReduxInspectorModal = ({ isOpen, onClose }) => {
  const [snapshot, setSnapshot] = useState(() => getTelemetrySnapshot());
  const totalEntities = useSelector(selectTotalProducts);
  const cartCount = useSelector(selectCartItemCount);
  const ordersCount = useSelector(selectOrderHistory).length;
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    const unsubscribe = subscribeTelemetry(setSnapshot);
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  const { logs, stats } = snapshot;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Redux Action Telemetry Inspector">
      <div className="modal-content inspector-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Activity size={19} color="#a78bfa" />
            <h3 className="modal-title">Redux Middleware &amp; Action Inspector</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={clearTelemetryLogs}
              className="btn btn-secondary btn-sm"
              title="Clear recorded action logs"
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
            <button type="button" onClick={onClose} className="icon-close-btn" aria-label="Close inspector">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Store Health Snapshot */}
        <div className="inspector-stats-row">
          <div className="inspector-stat">
            <span>Normalized Entities</span>
            <strong>{totalEntities}</strong>
          </div>
          <div className="inspector-stat">
            <span>Dispatched Actions</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="inspector-stat">
            <span>Async Fulfilled</span>
            <strong style={{ color: '#34d399' }}>{stats.fulfilled}</strong>
          </div>
          <div className="inspector-stat">
            <span>Async Rejected</span>
            <strong style={{ color: '#fb7185' }}>{stats.rejected}</strong>
          </div>
        </div>

        <div className="inspector-slice-pills">
          <span className="inspector-slice-pill">
            <Database size={12} /> Cart: <strong>{cartCount}</strong> items (persisted)
          </span>
          <span className="inspector-slice-pill">
            Orders: <strong>{ordersCount}</strong>
          </span>
          <span className="inspector-slice-pill">
            Session: <strong>{isAuthenticated ? 'Authenticated' : 'Guest'}</strong>
          </span>
        </div>

        {/* Live Action Stream */}
        <div className="inspector-log-list">
          {logs.length === 0 ? (
            <div className="inspector-empty">
              Interact with products, cart, filters, or login to inspect custom middleware logs in real time.
            </div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className={`inspector-log-row phase-${entry.phase}`}>
                <div className="inspector-log-top">
                  <span className={`phase-pill phase-${entry.phase}`}>{entry.phase}</span>
                  <code className="inspector-action-type">{entry.type}</code>
                  <span className="inspector-log-time">
                    {entry.durationMs}ms &bull; {entry.timestamp}
                  </span>
                </div>
                <div className="inspector-log-payload">
                  Payload: <code>{entry.payloadSummary}</code>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
