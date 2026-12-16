import React from 'react';
import { Card, CardContent, Box, Typography, LinearProgress, useTheme } from '@mui/material';
import { DonutLarge } from '@mui/icons-material';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { StatusBadge } from '../StatusBadge';
import { formatMoney } from '../../utils/dashboardAnalytics';

const CustomPieTooltip = ({ active, payload, currency, isDark }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <Box
      sx={{
        p: 1.4,
        borderRadius: '12px',
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
        border: `1px solid ${item.color}66`,
        boxShadow: '0 10px 24px rgba(0,0,0,0.35)'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
        <Box sx={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: item.color }} />
        <Typography variant="caption" fontWeight={800}>
          {item.name}
        </Typography>
      </Box>
      <Typography variant="body2" sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
        {item.value} orders ({item.percentage}%)
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "'JetBrains Mono', monospace" }}>
        Volume: {formatMoney(item.revenue, currency)}
      </Typography>
    </Box>
  );
};

export const OrderStatusPieChart = ({
  data = [],
  currency = 'USD',
  activeStatus = 'All',
  onSelectStatus = null
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const totalOrders = data.reduce((s, d) => s + d.value, 0);
  const chartData = data.filter((d) => d.value > 0);

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.75 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.9 }}>
            <DonutLarge color="secondary" fontSize="small" />
            <Typography variant="h6" fontSize="1.05rem">
              Order Status Breakdown
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Recharts Pie Chart &bull; Click any status slice or pill to filter
          </Typography>
        </Box>

        {totalOrders === 0 ? (
          <Box
            sx={{
              flex: 1,
              minHeight: 240,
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
            No orders available in the selected filter range.
          </Box>
        ) : (
          <>
            <Box sx={{ width: '100%', height: 210, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={3}
                    stroke="none"
                    onClick={(entry) => {
                      if (onSelectStatus && entry?.name) {
                        onSelectStatus(activeStatus === entry.name ? 'All' : entry.name);
                      }
                    }}
                    style={{ cursor: onSelectStatus ? 'pointer' : 'default' }}
                  >
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        opacity={activeStatus === 'All' || activeStatus === entry.name ? 1 : 0.35}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip currency={currency} isDark={isDark} />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Total Overlay */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                  pointerEvents: 'none'
                }}
              >
                <Typography
                  variant="h5"
                  sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, lineHeight: 1.1 }}
                >
                  {totalOrders}
                </Typography>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Orders
                </Typography>
              </Box>
            </Box>

            {/* Colored Status Indicators Legend (Completed, Processing, Pending, Cancelled) */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {data.map((item) => {
                const isSelected = activeStatus === item.name;
                return (
                  <Box
                    key={item.name}
                    onClick={() =>
                      onSelectStatus && onSelectStatus(isSelected ? 'All' : item.name)
                    }
                    sx={{
                      p: 0.9,
                      borderRadius: '10px',
                      border: '1px solid',
                      borderColor: isSelected ? item.color : 'divider',
                      backgroundColor: isSelected ? `${item.color}16` : 'transparent',
                      cursor: onSelectStatus ? 'pointer' : 'default',
                      transition: 'all 150ms ease',
                      '&:hover': {
                        borderColor: item.color
                      }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.55 }}>
                      <StatusBadge status={item.name} size="small" />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, fontFamily: "'JetBrains Mono', monospace" }}>
                        <Typography variant="caption" fontWeight={700}>
                          {item.value}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: 34, textAlign: 'right' }}>
                          {item.percentage}%
                        </Typography>
                      </Box>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percentage}
                      sx={{
                        height: 4,
                        borderRadius: 999,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.07)',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: item.color,
                          borderRadius: 999
                        }
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};
