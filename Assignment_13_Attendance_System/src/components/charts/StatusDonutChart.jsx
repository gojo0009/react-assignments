import React, { useState } from 'react';
import { PieChart } from 'lucide-react';
import { ATTENDANCE_STATUSES, ATTENDANCE_STATUS_ORDER } from '../../utils/attendanceConfig';

const polar = (cx, cy, r, deg) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const arcPath = (cx, cy, outerR, innerR, startDeg, endDeg) => {
  const oS = polar(cx, cy, outerR, endDeg);
  const oE = polar(cx, cy, outerR, startDeg);
  const iS = polar(cx, cy, innerR, endDeg);
  const iE = polar(cx, cy, innerR, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${oS.x} ${oS.y} A ${outerR} ${outerR} 0 ${large} 0 ${oE.x} ${oE.y} L ${iE.x} ${iE.y} A ${innerR} ${innerR} 0 ${large} 1 ${iS.x} ${iS.y} Z`;
};

export const StatusDonutChart = ({ kpis }) => {
  const [hoveredCode, setHoveredCode] = useState(null);

  const rawItems = ATTENDANCE_STATUS_ORDER.map((code) => {
    const meta = ATTENDANCE_STATUSES[code];
    const count =
      code === 'P'
        ? kpis.present
        : code === 'A'
          ? kpis.absent
          : code === 'L'
            ? kpis.late
            : code === 'PL'
              ? kpis.placed
              : kpis.official;
    return { code, ...meta, count };
  });

  const total = rawItems.reduce((s, i) => s + i.count, 0);
  const nonZero = rawItems.filter((i) => i.count > 0);

  let angle = 0;
  const slices = nonZero.map((item) => {
    const sweep = (item.count / total) * 360;
    const s = { ...item, start: angle, end: angle + sweep, pct: Math.round((item.count / total) * 100) };
    angle += sweep;
    return s;
  });

  const active = slices.find((s) => s.code === hoveredCode) || null;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <div>
          <h3 className="chart-title">
            <PieChart size={17} color="#34d399" />
            <span>Status Distribution</span>
          </h3>
          <p className="chart-subtitle">P, A, L, PL &amp; E marks across all records</p>
        </div>
        <span className="chart-pill">{total} marks</span>
      </div>

      {total === 0 ? (
        <div className="chart-empty">No attendance records logged yet.</div>
      ) : (
        <div className="donut-layout">
          <svg viewBox="0 0 220 220" className="donut-svg" role="img" aria-label="Attendance status donut chart">
            <circle cx="110" cy="110" r="76" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="30" />
            {slices.length === 1 ? (
              <circle cx="110" cy="110" r="76" fill="none" stroke={slices[0].color} strokeWidth="30" />
            ) : (
              slices.map((sl) => {
                const isH = hoveredCode === sl.code;
                const gap = sl.end - sl.start > 4 ? 1.5 : 0;
                return (
                  <path
                    key={sl.code}
                    d={arcPath(110, 110, isH ? 95 : 91, isH ? 58 : 61, sl.start + gap / 2, sl.end - gap / 2)}
                    fill={sl.color}
                    opacity={hoveredCode && !isH ? 0.35 : 0.96}
                    style={{ transition: 'all 180ms ease', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredCode(sl.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                  />
                );
              })
            )}
            <text x="110" y="102" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">
              {active ? active.shortLabel : 'Overall Rate'}
            </text>
            <text x="110" y="124" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {active ? `${active.pct}%` : `${kpis.overallPercentage}%`}
            </text>
          </svg>

          <div className="donut-legend">
            {rawItems.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div
                  key={item.code}
                  className={`donut-legend-row ${hoveredCode === item.code ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredCode(item.code)}
                  onMouseLeave={() => setHoveredCode(null)}
                >
                  <span className="legend-dot" style={{ background: item.color }} />
                  <span className="legend-name">{item.shortLabel}</span>
                  <span className="legend-val">
                    {item.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
