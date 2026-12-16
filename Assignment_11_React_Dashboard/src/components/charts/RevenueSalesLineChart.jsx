import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  useTheme
} from '@mui/material';
import { ShowChart } from '@mui/icons-material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { formatMoney, formatCompactMoney } from '../../utils/dashboardAnalytics';

const CustomTrendTooltip = ({ active, payload, currency, isDark }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: '12px',
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
        border: isDark ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(15,23,42,0.12)',
        boxShadow: '0 12px 28px rgba(0,0,0,0.35)',
        minWidth: 185
      }}
    >
      <Typography variant="caption" fontWeight={700} sx={{ display: 'block', mb: 0.75 }}>
        {row.fullDate}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.45 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontSize: '0.8rem' }}>
          <span style={{ color: '#818cf8', fontWeight: 600 }}>Revenue:</span>
          <strong style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            {formatMoney(row.revenue, currency)}
          </strong>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontSize: '0.8rem' }}>
          <span style={{ color: '#06b6d4', fontWeight: 600 }}>Sales (Units):</span>
          <strong style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            {row.sales} units
          </strong>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontSize: '0.76rem', opacity: 0.75 }}>
          <span>Orders:</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{row.orders}</span>
        </Box>
      </Box>
    </Box>
  );
};

export const RevenueSalesLineChart = ({ data = [], currency = 'USD' }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [seriesMode, setSeriesMode] = useState('both'); // 'both' | 'revenue' | 'sales'

  const showRevenue = seriesMode === 'both' || seriesMode === 'revenue';
  const showSales = seriesMode === 'both' || seriesMode === 'sales';

  const gridStroke = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)';
  const axisTickColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.25
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
              <ShowChart color="primary" fontSize="small" />
              <Typography variant="h6" fontSize="1.05rem">
                Revenue / Sales Trend
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">
              Recharts Line Chart tracking revenue and sales volume over the selected period
            </Typography>
          </Box>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={seriesMode}
            onChange={(_, val) => val && setSeriesMode(val)}
            aria-label="Chart metric selection"
          >
            <ToggleButton value="both" sx={{ px: 1.4, fontSize: '0.75rem' }}>
              Both
            </ToggleButton>
            <ToggleButton value="revenue" sx={{ px: 1.4, fontSize: '0.75rem' }}>
              Revenue
            </ToggleButton>
            <ToggleButton value="sales" sx={{ px: 1.4, fontSize: '0.75rem' }}>
              Sales
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {data.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              minHeight: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed',
              borderColor: 'divider',
              borderRadius: '12px',
              color: 'text.secondary',
              fontSize: '0.88rem'
            }}
          >
            No orders match the active filters to plot a Revenue / Sales trend.
          </Box>
        ) : (
          <Box sx={{ width: '100%', height: 325 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 14, left: 4, bottom: 5 }}>
                <CartesianGrid strokeDasharray="4 4" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={{ stroke: gridStroke }}
                  tickLine={false}
                />

                {showRevenue && (
                  <YAxis
                    yAxisId="revenue"
                    orientation="left"
                    tickFormatter={(v) => formatCompactMoney(v, currency)}
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                  />
                )}

                {showSales && (
                  <YAxis
                    yAxisId="sales"
                    orientation={showRevenue ? 'right' : 'left'}
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={42}
                  />
                )}

                <Tooltip
                  content={<CustomTrendTooltip currency={currency} isDark={isDark} />}
                />
                <Legend
                  wrapperStyle={{ fontSize: '0.8rem', paddingTop: '10px' }}
                />

                {showRevenue && (
                  <Line
                    yAxisId="revenue"
                    type="monotone"
                    dataKey="revenue"
                    name={`Revenue (${currency})`}
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 3.5, fill: '#6366f1', strokeWidth: 2, stroke: isDark ? '#0b0f19' : '#ffffff' }}
                    activeDot={{ r: 6, fill: '#818cf8' }}
                  />
                )}

                {showSales && (
                  <Line
                    yAxisId="sales"
                    type="monotone"
                    dataKey="sales"
                    name="Sales (Units)"
                    stroke="#06b6d4"
                    strokeWidth={2.6}
                    strokeDasharray={showRevenue ? '5 4' : undefined}
                    dot={{ r: 3, fill: '#06b6d4', strokeWidth: 2, stroke: isDark ? '#0b0f19' : '#ffffff' }}
                    activeDot={{ r: 6, fill: '#38bdf8' }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
