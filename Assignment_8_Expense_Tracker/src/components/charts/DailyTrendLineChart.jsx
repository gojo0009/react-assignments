import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '../../utils/currency';

const getNiceMax = (rawMax) => {
  if (!rawMax || rawMax <= 0) return 500;
  const mag = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const norm = rawMax / mag;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const chosen = steps.find((s) => norm <= s) || 10;
  return chosen * mag;
};

// Monotone-safe smooth cubic bezier path so curves never overshoot below zero
const buildSmoothPath = (points, baselineY) => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    const cp1y = Math.min(baselineY, p0.y);
    const cp2y = Math.min(baselineY, p1.y);
    d += ` C ${midX} ${cp1y}, ${midX} ${cp2y}, ${p1.x} ${p1.y}`;
  }
  return d;
};

export const DailyTrendLineChart = ({
  trendData,
  currency = 'INR',
  monthLabel = '',
  title = 'Daily Expenses Trend',
  subtitle = 'Per-day expenditure trajectory across the selected month'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'cumulative'

  const days = trendData?.days || [];
  const totalExpense = trendData?.totalExpense || 0;
  const avgDaily = trendData?.avgDaily || 0;
  const peakDay = trendData?.peakDay || null;

  const width = 760;
  const height = 265;
  const padLeft = 58;
  const padRight = 22;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const values = days.map((d) => (viewMode === 'cumulative' ? d.cumulativeExpense : d.expense));
  const rawMax = Math.max(...values, viewMode === 'daily' ? avgDaily : 0, 0);
  const yMax = getNiceMax(rawMax);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(yMax * r));

  const getX = (idx) =>
    days.length > 1 ? padLeft + (idx / (days.length - 1)) * plotW : padLeft + plotW / 2;
  const getY = (val) => padTop + plotH - (yMax > 0 ? (val / yMax) * plotH : 0);

  const points = days.map((d, idx) => ({
    ...d,
    value: viewMode === 'cumulative' ? d.cumulativeExpense : d.expense,
    x: getX(idx),
    y: getY(viewMode === 'cumulative' ? d.cumulativeExpense : d.expense)
  }));

  const linePath = buildSmoothPath(points, baselineY);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
      : '';

  const avgY = viewMode === 'daily' && avgDaily > 0 ? getY(avgDaily) : null;
  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const sliceWidth = days.length > 0 ? plotW / days.length : plotW;

  // Choose clean X-axis tick days (1, 5, 10, 15, 20, 25, last day)
  const xTickSet = new Set([1, 5, 10, 15, 20, 25, days.length]);

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <TrendingUp size={17} className="chart-title-icon" style={{ color: '#06b6d4' }} />
            <span>{title}</span>
            {monthLabel && <span className="chart-title-tag">{monthLabel}</span>}
          </h3>
          <p className="chart-subtitle">{subtitle}</p>
        </div>

        <div className="chart-header-controls">
          {peakDay && totalExpense > 0 && (
            <span className="chart-pill peak-pill">
              Peak: Day {peakDay.day} ({formatCurrency(peakDay.expense, currency, { decimals: 0 })})
            </span>
          )}

          <div className="segmented-toggle" role="group" aria-label="Trend line mode">
            <button
              type="button"
              className={`seg-btn ${viewMode === 'daily' ? 'active' : ''}`}
              onClick={() => setViewMode('daily')}
            >
              Per Day
            </button>
            <button
              type="button"
              className={`seg-btn ${viewMode === 'cumulative' ? 'active' : ''}`}
              onClick={() => setViewMode('cumulative')}
            >
              Cumulative
            </button>
          </div>
        </div>
      </div>

      {totalExpense === 0 ? (
        <div className="chart-empty">
          <TrendingUp size={32} />
          <p>No daily expenses logged for {monthLabel || 'this month'} yet.</p>
        </div>
      ) : (
        <div className="svg-chart-container">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="responsive-svg-chart"
            role="img"
            aria-label="Line chart displaying per-day expenses trend"
          >
            <defs>
              <linearGradient id="dailyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.34" />
                <stop offset="70%" stopColor="#6366f1" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="dailyLineStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="50%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Ticks */}
            {yTicks.map((tick, idx) => {
              const y = getY(tick);
              return (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke={idx === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'}
                    strokeDasharray={idx === 0 ? undefined : '4 4'}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="chart-axis-text"
                  >
                    {formatCompactCurrency(tick, currency)}
                  </text>
                </g>
              );
            })}

            {/* Daily Average Dashed Reference Line */}
            {avgY !== null && (
              <g>
                <line
                  x1={padLeft}
                  y1={avgY}
                  x2={width - padRight}
                  y2={avgY}
                  stroke="rgba(245, 158, 11, 0.65)"
                  strokeWidth="1.5"
                  strokeDasharray="6 5"
                />
                <rect
                  x={width - padRight - 108}
                  y={Math.max(padTop, avgY - 19)}
                  width="106"
                  height="17"
                  rx="4"
                  fill="rgba(245, 158, 11, 0.16)"
                  stroke="rgba(245, 158, 11, 0.45)"
                />
                <text
                  x={width - padRight - 55}
                  y={Math.max(padTop + 12, avgY - 7)}
                  textAnchor="middle"
                  fill="#fcd34d"
                  fontSize="10"
                  fontWeight="700"
                >
                  Avg {formatCompactCurrency(avgDaily, currency)}/d
                </text>
              </g>
            )}

            {/* Area Fill & Line Stroke */}
            <path d={areaPath} fill="url(#dailyAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="url(#dailyLineStroke)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Active Vertical Crosshair */}
            {hoveredPoint && (
              <line
                x1={hoveredPoint.x}
                y1={padTop}
                x2={hoveredPoint.x}
                y2={baselineY}
                stroke="rgba(6, 182, 212, 0.5)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* Data Point Dots (shown for non-zero days, peak day, or hovered day) */}
            {points.map((pt, idx) => {
              const isHovered = hoveredIdx === idx;
              const isPeak = viewMode === 'daily' && peakDay && pt.day === peakDay.day;
              const showDot = isHovered || isPeak || (viewMode === 'daily' && pt.expense > 0);
              if (!showDot) return null;

              return (
                <g key={pt.dateStr} pointerEvents="none">
                  {(isHovered || isPeak) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 10 : 8}
                      fill={isPeak ? 'rgba(244, 63, 94, 0.22)' : 'rgba(6, 182, 212, 0.22)'}
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 5 : isPeak ? 4.5 : 3}
                    fill={isPeak ? '#fb7185' : '#06b6d4'}
                    stroke="#0b0f19"
                    strokeWidth="2"
                  />
                </g>
              );
            })}

            {/* X-Axis Day Ticks */}
            {points.map((pt) => {
              if (!xTickSet.has(pt.day)) return null;
              return (
                <text
                  key={`tick-${pt.day}`}
                  x={pt.x}
                  y={height - 13}
                  textAnchor="middle"
                  className={`chart-axis-text ${hoveredPoint?.day === pt.day ? 'highlight' : ''}`}
                >
                  Day {pt.day}
                </text>
              );
            })}

            {/* Invisible Interactive Hit Columns for Smooth Hovering */}
            {points.map((pt, idx) => (
              <rect
                key={`hit-${pt.day}`}
                x={Math.max(padLeft, pt.x - sliceWidth / 2)}
                y={padTop}
                width={sliceWidth}
                height={plotH}
                fill="transparent"
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            ))}
          </svg>

          {/* Interactive Readout Footer */}
          <div className="chart-hover-strip">
            {hoveredPoint ? (
              <>
                <span className="hover-strip-title">{hoveredPoint.fullDate}</span>
                <div className="hover-strip-metrics">
                  <span className="metric-negative">
                    Day Spend: <strong>{formatCurrency(hoveredPoint.expense, currency)}</strong>
                  </span>
                  <span style={{ color: '#94a3b8' }}>
                    {hoveredPoint.count} {hoveredPoint.count === 1 ? 'expense' : 'expenses'}
                  </span>
                  <span style={{ color: '#7dd3fc' }}>
                    Month-to-Date:{' '}
                    <strong>{formatCurrency(hoveredPoint.cumulativeExpense, currency)}</strong>
                  </span>
                </div>
              </>
            ) : (
              <span className="hover-strip-hint">
                Hover across any day of {monthLabel} to inspect exact daily spend and cumulative outflow.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
