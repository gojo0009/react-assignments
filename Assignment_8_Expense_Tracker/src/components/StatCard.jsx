import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtext,
  icon: Icon,
  color = '99, 102, 241',
  percentage,
  trend = null, // { value: number, label: string, invertSentiment?: boolean }
  valueColor = '#ffffff'
}) => {
  let trendBadge = null;
  if (trend && trend.value !== null && trend.value !== undefined) {
    const isUp = trend.value >= 0;
    const isGood = trend.invertSentiment ? !isUp : isUp;
    trendBadge = (
      <span className={`stat-trend-pill ${isGood ? 'good' : 'bad'}`}>
        {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        <span>
          {isUp ? '+' : ''}
          {trend.value}% {trend.label || 'vs last mo'}
        </span>
      </span>
    );
  }

  return (
    <div
      className="stat-card"
      style={{ '--accent-gradient': `linear-gradient(90deg, rgb(${color}), rgba(${color}, 0.45))` }}
    >
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        <div
          className="stat-icon-box"
          style={{ background: `rgba(${color}, 0.15)`, color: `rgb(${color})` }}
        >
          {Icon && <Icon size={20} />}
        </div>
      </div>

      <div className="stat-value" style={{ color: valueColor }}>
        {value}
      </div>

      {percentage !== undefined && (
        <div className="stat-progress-track">
          <div
            className="stat-progress-fill"
            style={{
              width: `${Math.min(100, Math.max(0, percentage))}%`,
              background: `rgb(${color})`
            }}
          />
        </div>
      )}

      <div className="stat-footer-row">
        <div className="stat-subtext">{subtext}</div>
        {trendBadge}
      </div>
    </div>
  );
};
