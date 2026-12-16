import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';

export const AttendanceTrendLineChart = ({
  data = [],
  mode = 'daily',
  threshold = 45
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 720;
  const height = 250;
  const padLeft = 46;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const yTicks = [0, 25, 50, 75, 100];
  const getY = (pct) => padTop + plotH - (Math.min(100, Math.max(0, pct)) / 100) * plotH;
  const getX = (idx) =>
    data.length > 1 ? padLeft + (idx / (data.length - 1)) * plotW : padLeft + plotW / 2;

  const points = data.map((row, idx) => ({
    ...row,
    label: mode === 'monthly' ? row.monthLabel.slice(0, 6) : row.date.slice(5),
    fullLabel: mode === 'monthly' ? row.monthLabel : row.date,
    x: getX(idx),
    y: getY(row.percentage)
  }));

  const lineD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD =
    points.length > 0
      ? `${lineD} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
      : '';

  const thresholdY = getY(threshold);
  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;
  const hitW = data.length > 0 ? plotW / data.length : plotW;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <TrendingUp size={17} color="#06b6d4" />
            <span>{mode === 'monthly' ? 'Monthly Attendance % Trend' : 'Daily Attendance % Trend'}</span>
          </h3>
          <p className="chart-subtitle">
            Attendance percentage trajectory across recorded {mode === 'monthly' ? 'months' : 'session dates'}
          </p>
        </div>
        <span className="chart-pill">{data.length} {mode === 'monthly' ? 'months' : 'dates'}</span>
      </div>

      {data.length === 0 ? (
        <div className="chart-empty">No attendance trend data matches your filters.</div>
      ) : (
        <div className="svg-chart-wrap">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="responsive-svg-chart"
            role="img"
            aria-label="Line chart of attendance percentage trend"
          >
            <defs>
              <linearGradient id="attAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
            </defs>

            {yTicks.map((t) => {
              const y = getY(t);
              return (
                <g key={t}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke={t === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'}
                    strokeDasharray={t === 0 ? undefined : '4 4'}
                  />
                  <text x={padLeft - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                    {t}%
                  </text>
                </g>
              );
            })}

            {/* Threshold line */}
            <line
              x1={padLeft}
              y1={thresholdY}
              x2={width - padRight}
              y2={thresholdY}
              stroke="#f43f5e"
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />

            {points.length > 1 && <path d={areaD} fill="url(#attAreaGrad)" />}
            {points.length > 1 && (
              <path
                d={lineD}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((pt, idx) => {
              const isHovered = hoveredIdx === idx;
              const isLow = pt.percentage < threshold;
              return (
                <g key={pt.fullLabel}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill={isLow ? '#f43f5e' : '#06b6d4'}
                    stroke="#0b0f19"
                    strokeWidth="2"
                  />
                  {(data.length <= 10 || idx % 2 === 0 || idx === data.length - 1) && (
                    <text
                      x={pt.x}
                      y={height - 12}
                      textAnchor="middle"
                      className={`chart-axis-text ${isHovered ? 'highlight' : ''}`}
                    >
                      {pt.label}
                    </text>
                  )}
                  <rect
                    x={Math.max(padLeft, pt.x - hitW / 2)}
                    y={padTop}
                    width={hitW}
                    height={plotH}
                    fill="transparent"
                    style={{ cursor: 'crosshair' }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                </g>
              );
            })}
          </svg>

          <div className="chart-hover-strip">
            {hovered ? (
              <>
                <strong>{hovered.fullLabel}</strong>
                <span className="hover-strip-mono">
                  {hovered.percentage}% ({hovered.attended}/{hovered.total} &bull; P:{hovered.P} A:{hovered.A} L:{hovered.L} PL:{hovered.PL} E:{hovered.E})
                </span>
              </>
            ) : (
              <span className="hover-strip-hint">
                Hover points to inspect attendance % and exact status counts.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
