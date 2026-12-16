import React from 'react';
import { getStatusMeta } from '../utils/attendanceConfig';

export const StatusPill = ({ code, compact = false }) => {
  const meta = getStatusMeta(code);
  return (
    <span
      className={`status-pill ${compact ? 'compact' : ''}`}
      style={{
        color: meta.color,
        backgroundColor: `rgba(${meta.rgb}, 0.16)`,
        borderColor: `rgba(${meta.rgb}, 0.38)`
      }}
      title={meta.description}
    >
      <span className="status-pill-dot" style={{ backgroundColor: meta.color }} />
      <span>{compact ? meta.code : meta.shortLabel}</span>
    </span>
  );
};
