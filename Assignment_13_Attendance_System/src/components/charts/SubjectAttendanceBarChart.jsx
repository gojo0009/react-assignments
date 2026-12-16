import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

export const SubjectAttendanceBarChart = ({ data = [], threshold = 45 }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 620;
  const height = 265;
  const padLeft = 46;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yTicks = [0, 25, 50, 75, 100];
  const getY = (pct) => padTop + plotH - (Math.min(100, Math.max(0, pct)) / 100) * plotH;
  const thresholdY = getY(threshold);

  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.min(44, Math.max(20, slotW * 0.48));
  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <BarChart3 size={17} color="#818cf8" />
            <span>Attendance % by Subject</span>
          </h3>
          <p className="chart-subtitle">
            Includes live configurable threshold benchmark ({threshold}%)
          </p>
        </div>
        <span className="chart-pill">Threshold: {threshold}%</span>
      </div>

      {data.length === 0 ? (
        <div className="chart-empty">No subject attendance data matches the active filters.</div>
      ) : (
        <div className="svg-chart-wrap">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="responsive-svg-chart"
            role="img"
            aria-label="Bar chart showing attendance percentage by subject"
          >
            {/* Horizontal grid & Y ticks */}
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

            {/* Threshold Dashed Line */}
            <g>
              <line
                x1={padLeft}
                y1={thresholdY}
                x2={width - padRight}
                y2={thresholdY}
                stroke="#f43f5e"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <rect
                x={width - padRight - 96}
                y={Math.max(padTop, thresholdY - 18)}
                width="94"
                height="16"
                rx="4"
                fill="rgba(244, 63, 94, 0.18)"
                stroke="rgba(244, 63, 94, 0.5)"
              />
              <text
                x={width - padRight - 49}
                y={Math.max(padTop + 11, thresholdY - 7)}
                textAnchor="middle"
                fill="#fda4af"
                fontSize="10"
                fontWeight="700"
              >
                Min {threshold}%
              </text>
            </g>

            {/* Subject Bars */}
            {data.map((item, idx) => {
              const cx = padLeft + idx * slotW + slotW / 2;
              const y = getY(item.percentage);
              const barH = Math.max(2, padTop + plotH - y);
              const isBelow = item.percentage < threshold;
              const isHovered = hoveredIdx === idx;
              const fillColor = isBelow
                ? '#f43f5e'
                : item.percentage >= 80
                  ? '#10b981'
                  : '#6366f1';

              return (
                <g
                  key={item.code}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <rect
                    x={cx - barW / 2}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill={fillColor}
                    opacity={hoveredIdx !== null && !isHovered ? 0.45 : 0.94}
                    style={{ transition: 'all 200ms ease' }}
                  />
                  <text
                    x={cx}
                    y={Math.max(padTop + 10, y - 6)}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {item.percentage}%
                  </text>
                  <text
                    x={cx}
                    y={height - 15}
                    textAnchor="middle"
                    className={`chart-axis-text ${isHovered ? 'highlight' : ''}`}
                  >
                    {item.code}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="chart-hover-strip">
            {hovered ? (
              <>
                <strong>
                  {hovered.code} — {hovered.name}
                </strong>
                <span className="hover-strip-mono">
                  {hovered.percentage}% ({hovered.attended}/{hovered.total} attended &bull; P:{hovered.P} A:{hovered.A} L:{hovered.L} PL:{hovered.PL} E:{hovered.E})
                </span>
              </>
            ) : (
              <span className="hover-strip-hint">
                Hover any subject bar to inspect detailed P / A / L / PL / E attendance breakdown.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
