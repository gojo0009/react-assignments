import React, { useState, useEffect } from 'react';
import { Activity, X, Trash2 } from 'lucide-react';
import {
  getMonitorSnapshot,
  subscribeMonitor,
  clearMonitorLogs
} from '../store/middleware/actionMonitor';

export const ReduxMonitorModal = ({ isOpen, onClose }) => {
  const [snap, setSnap] = useState(() => getMonitorSnapshot());

  useEffect(() => subscribeMonitor(setSnap), []);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Redux Action Monitor">
      <div className="modal-content inspector-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Activity size={18} color="#34d399" />
            <h3 className="modal-title">Redux Toolkit Middleware Monitor</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" onClick={clearMonitorLogs} className="btn btn-secondary btn-sm">
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
            <button type="button" onClick={onClose} className="icon-close-btn" aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="inspector-stats-row">
          <div className="inspector-stat">
            <span>Total Actions</span>
            <strong>{snap.stats.total}</strong>
          </div>
          <div className="inspector-stat">
            <span>Sync</span>
            <strong>{snap.stats.sync}</strong>
          </div>
          <div className="inspector-stat">
            <span>Fulfilled</span>
            <strong style={{ color: '#34d399' }}>{snap.stats.fulfilled}</strong>
          </div>
          <div className="inspector-stat">
            <span>Rejected</span>
            <strong style={{ color: '#fb7185' }}>{snap.stats.rejected}</strong>
          </div>
        </div>

        <div className="inspector-log-list">
          {snap.logs.length === 0 ? (
            <div className="inspector-empty">
              Mark attendance, edit students, or change filters to watch custom Redux middleware logs live.
            </div>
          ) : (
            snap.logs.map((entry) => (
              <div key={entry.id} className="inspector-log-row">
                <div className="inspector-log-top">
                  <span className={`phase-pill phase-${entry.phase}`}>{entry.phase}</span>
                  <code className="inspector-action-type">{entry.type}</code>
                  <span className="inspector-log-time">
                    {entry.durationMs}ms &bull; {entry.timestamp}
                  </span>
                </div>
                <div className="inspector-log-payload">
                  Students: <strong>{entry.studentsTotal}</strong> &bull; Attendance records:{' '}
                  <strong>{entry.recordsTotal}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
