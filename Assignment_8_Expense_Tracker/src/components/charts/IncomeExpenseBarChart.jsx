import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '../../utils/currency';

const getNiceMax = (rawMax) => {
  if (!rawMax || rawMax <= 0) return 1000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const norm = rawMax / magnitude;
  let nice;
  if (norm <= 1.2) nice = 1.2;
  else if (norm <= 1.5) nice = 1.5;
  else if (norm <= 2) nice = 2;
  else if (norm <= 2.5) nice = 2.5;
  else if (norm <= 3) nice = 3;
  else if (norm <= 4) nice = 4;
  else if (norm <= 5) nice = 5;
  else if (norm <= 6) nice = 6;
  else if (norm <= 8) nice = 8;
  else nice = 10;
  return nice * magnitude;
};

export const IncomeExpenseBarChart = ({
  data = [],
  currency = 'INR',
  mode = '6months',
  onModeChange = null,
  onSelectMonth = null,
  title = 'Income vs Expense',
  subtitle = 'Side-by-side cashflow comparison'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const rawMax = Math.max(
    ...data.map((d) => Math.max(d.income || 0, d.expense || 0)),
    0
  );
  const yMax = getNiceMax(rawMax);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(yMax * ratio));

  // SVG coordinate system
  const width = 620;
  const height = 270;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 22;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const groupWidth = data.length > 0 ? plotW / data.length : plotW;
  const barWidth = Math.min(24, Math.max(12, groupWidth * 0.27));
  const barGap = Math.max(4, Math.min(8, groupWidth * 0.08));

  const getY = (val) => padTop + plotH - (yMax > 0 ? (val / yMax) * plotH : 0);
  const hasAnyValues = data.some((d) => d.income > 0 || d.expense > 0);
  const hoveredItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <BarChart3 size={17} className="chart-title-icon" style={{ color: '#34d399' }} />
            <span>{title}</span>
          </h3>
          <p className="chart-subtitle">{subtitle}</p>
        </div>

        <div className="chart-header-controls">
          <div className="chart-inline-legend">
            <span className="legend-chip">
              <span className="legend-dot" style={{ background: '#10b981' }} />
              Income
            </span>
            <span className="legend-chip">
              <span className="legend-dot" style={{ background: '#f43f5e' }} />
              Expense
            </span>
          </div>

          {onModeChange && (
            <div className="segmented-toggle" role="group" aria-label="Bar chart granularity">
              <button
                type="button"
                className={`seg-btn ${mode === '6months' ? 'active' : ''}`}
                onClick={() => onModeChange('6months')}
              >
                6 Months
              </button>
              <button
                type="button"
                className={`seg-btn ${mode === 'weekly' ? 'active' : ''}`}
                onClick={() => onModeChange('weekly')}
              >
                Weekly
              </button>
            </div>
          )}
        </div>
      </div>

      {!hasAnyValues ? (
        <div className="chart-empty">
          <BarChart3 size={32} />
          <p>Add income or expense records to visualize cashflow bars.</p>
        </div>
      ) : (
        <div className="svg-chart-container">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="responsive-svg-chart"
            role="img"
            aria-label="Bar chart comparing Income vs Expense"
          >
            <defs>
              <linearGradient id="incomeBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
              <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#e11d48" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Labels */}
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

            {/* Bar Groups */}
            {data.map((item, idx) => {
              const centerX = padLeft + idx * groupWidth + groupWidth / 2;
              const incX = centerX - barGap / 2 - barWidth;
              const expX = centerX + barGap / 2;

              const incY = getY(item.income);
              const expY = getY(item.expense);
              const incH = Math.max(0, padTop + plotH - incY);
              const expH = Math.max(0, padTop + plotH - expY);

              const isHovered = hoveredIdx === idx;
              const clickable = mode === '6months' && onSelectMonth && item.monthKey;

              return (
                <g
                  key={item.label}
                  style={{ cursor: clickable ? 'pointer' : 'default' }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => clickable && onSelectMonth(item.monthKey)}
                >
                  {/* Hover column highlight */}
                  <rect
                    x={padLeft + idx * groupWidth + 4}
                    y={padTop}
                    width={Math.max(0, groupWidth - 8)}
                    height={plotH}
                    rx="8"
                    fill={
                      isHovered
                        ? 'rgba(99, 102, 241, 0.1)'
                        : item.isCurrent
                          ? 'rgba(255, 255, 255, 0.025)'
                          : 'transparent'
                    }
                    style={{ transition: 'fill 180ms ease' }}
                  />

                  {/* Income Bar */}
                  <rect
                    x={incX}
                    y={incH > 0 ? incY : padTop + plotH - 2}
                    width={barWidth}
                    height={incH > 0 ? incH : 2}
                    rx="4"
                    fill="url(#incomeBarGrad)"
                    opacity={hoveredIdx !== null && !isHovered ? 0.45 : 0.95}
                    style={{
                      transition: 'all 220ms ease',
                      filter: isHovered ? 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))' : 'none'
                    }}
                  />

                  {/* Expense Bar */}
                  <rect
                    x={expX}
                    y={expH > 0 ? expY : padTop + plotH - 2}
                    width={barWidth}
                    height={expH > 0 ? expH : 2}
                    rx="4"
                    fill="url(#expenseBarGrad)"
                    opacity={hoveredIdx !== null && !isHovered ? 0.45 : 0.95}
                    style={{
                      transition: 'all 220ms ease',
                      filter: isHovered ? 'drop-shadow(0 0 8px rgba(244, 63, 94, 0.5))' : 'none'
                    }}
                  />

                  {/* X-Axis Period Label */}
                  <text
                    x={centerX}
                    y={height - 14}
                    textAnchor="middle"
                    className={`chart-axis-text ${item.isCurrent || isHovered ? 'highlight' : ''}`}
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive Readout Footer / Tooltip Bar */}
          <div className="chart-hover-strip">
            {hoveredItem ? (
              <>
                <span className="hover-strip-title">{hoveredItem.fullLabel}</span>
                <div className="hover-strip-metrics">
                  <span className="metric-positive">
                    Income: <strong>{formatCurrency(hoveredItem.income, currency)}</strong>
                  </span>
                  <span className="metric-negative">
                    Expense: <strong>{formatCurrency(hoveredItem.expense, currency)}</strong>
                  </span>
                  <span className={hoveredItem.net >= 0 ? 'metric-positive' : 'metric-negative'}>
                    Net: <strong>{formatCurrency(hoveredItem.net, currency, { showSign: true })}</strong>
                  </span>
                </div>
              </>
            ) : (
              <span className="hover-strip-hint">
                {mode === '6months'
                  ? 'Hover any month to inspect exact figures, or click a month column to switch focus.'
                  : 'Hover any week to inspect weekly income, spending, and net balance.'}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
