import React, { useState } from 'react';
import { PieChart as PieIcon } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';

// Converts polar coordinates to cartesian for SVG arc generation
const polarToCartesian = (cx, cy, r, angleDeg) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
};

// Creates an SVG donut arc path between startAngle and endAngle
const describeDonutArc = (cx, cy, outerR, innerR, startAngle, endAngle) => {
  const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x} ${innerStart.y}`,
    'Z'
  ].join(' ');
};

export const CategoryPieChart = ({
  data = [],
  currency = 'INR',
  title = 'Expenses by Category',
  subtitle = 'Spending distribution across categories',
  onSelectCategory = null
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const totalExpense = data.reduce((sum, item) => sum + item.amount, 0);
  const activeSlice = hoveredIndex !== null ? data[hoveredIndex] : null;

  // Build angular geometry for slices
  let currentAngle = 0;
  const slices = data.map((item, idx) => {
    const sweep = totalExpense > 0 ? (item.amount / totalExpense) * 360 : 0;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    const midAngle = startAngle + sweep / 2;
    currentAngle = endAngle;
    return { ...item, idx, startAngle, endAngle, midAngle, sweep };
  });

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <PieIcon size={17} className="chart-title-icon" style={{ color: '#a5b4fc' }} />
            <span>{title}</span>
          </h3>
          <p className="chart-subtitle">{subtitle}</p>
        </div>
        {data.length > 0 && (
          <span className="chart-pill">{data.length} {data.length === 1 ? 'category' : 'categories'}</span>
        )}
      </div>

      {data.length === 0 || totalExpense === 0 ? (
        <div className="chart-empty">
          <PieIcon size={32} />
          <p>No expense records in this period to plot.</p>
        </div>
      ) : (
        <div className="pie-chart-layout">
          {/* Interactive SVG Donut/Pie */}
          <div className="pie-svg-wrap">
            <svg
              viewBox="0 0 240 240"
              className="pie-svg"
              role="img"
              aria-label="Pie chart showing expenses by category"
            >
              {/* Subtle outer ring track */}
              <circle
                cx="120"
                cy="120"
                r="82"
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth="36"
              />

              {slices.length === 1 ? (
                <circle
                  cx="120"
                  cy="120"
                  r="82"
                  fill="none"
                  stroke={slices[0].color}
                  strokeWidth={hoveredIndex === 0 ? '40' : '36'}
                  style={{ cursor: onSelectCategory ? 'pointer' : 'default', transition: 'all 200ms ease' }}
                  onMouseEnter={() => setHoveredIndex(0)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => onSelectCategory && onSelectCategory(slices[0].category)}
                />
              ) : (
                slices.map((slice) => {
                  const isHovered = hoveredIndex === slice.idx;
                  const isDimmed = hoveredIndex !== null && !isHovered;
                  const outerR = isHovered ? 105 : 100;
                  const innerR = isHovered ? 61 : 63;
                  // Slight gap for visual separation between adjacent slices
                  const gap = slice.sweep > 4 ? 1.1 : 0;
                  const pathD = describeDonutArc(
                    120,
                    120,
                    outerR,
                    innerR,
                    slice.startAngle + gap / 2,
                    slice.endAngle - gap / 2
                  );

                  return (
                    <path
                      key={slice.category}
                      d={pathD}
                      fill={slice.color}
                      opacity={isDimmed ? 0.35 : 0.96}
                      style={{
                        cursor: onSelectCategory ? 'pointer' : 'default',
                        transition: 'all 220ms cubic-bezier(0.4, 0, 0.2, 1)',
                        filter: isHovered ? `drop-shadow(0 0 10px rgba(${slice.rgb}, 0.55))` : 'none'
                      }}
                      onMouseEnter={() => setHoveredIndex(slice.idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={() => onSelectCategory && onSelectCategory(slice.category)}
                    />
                  );
                })
              )}

              {/* Center Readout */}
              <g className="pie-center-text" pointerEvents="none">
                <text x="120" y="106" textAnchor="middle" className="pie-center-label">
                  {activeSlice
                    ? activeSlice.category.length > 14
                      ? activeSlice.category.slice(0, 13) + '…'
                      : activeSlice.category
                    : 'Total Spent'}
                </text>
                <text x="120" y="128" textAnchor="middle" className="pie-center-value">
                  {formatCurrency(activeSlice ? activeSlice.amount : totalExpense, currency, {
                    decimals: 0
                  })}
                </text>
                <text
                  x="120"
                  y="146"
                  textAnchor="middle"
                  className="pie-center-sub"
                  fill={activeSlice ? activeSlice.color : '#94a3b8'}
                >
                  {activeSlice
                    ? `${activeSlice.percentage.toFixed(1)}% of expenses`
                    : `${data.reduce((s, d) => s + d.count, 0)} expenses`}
                </text>
              </g>
            </svg>
          </div>

          {/* Interactive Category Legend */}
          <div className="pie-legend-list">
            {slices.map((slice) => {
              const isHovered = hoveredIndex === slice.idx;
              return (
                <button
                  key={slice.category}
                  type="button"
                  className={`pie-legend-item ${isHovered ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredIndex(slice.idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => onSelectCategory && onSelectCategory(slice.category)}
                  title={
                    onSelectCategory
                      ? `Filter transactions by ${slice.category}`
                      : slice.category
                  }
                >
                  <div className="pie-legend-top">
                    <div className="pie-legend-name-wrap">
                      <span
                        className="pie-legend-dot"
                        style={{
                          backgroundColor: slice.color,
                          boxShadow: `0 0 8px rgba(${slice.rgb}, 0.55)`
                        }}
                      />
                      <span className="pie-legend-name">{slice.category}</span>
                    </div>
                    <div className="pie-legend-metrics">
                      <span className="pie-legend-amount">
                        {formatCurrency(slice.amount, currency, { decimals: 0 })}
                      </span>
                      <span className="pie-legend-pct">{slice.percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="pie-legend-bar-track">
                    <div
                      className="pie-legend-bar-fill"
                      style={{
                        width: `${Math.max(2, slice.percentage)}%`,
                        backgroundColor: slice.color
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
