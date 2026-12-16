import React, { useMemo } from 'react';
import { Box, Grid, Typography, Stack } from '@mui/material';
import { AttachMoney, Inventory2, ShoppingCart, Groups } from '@mui/icons-material';
import { useOrders } from '../context/OrderContext';
import {
  computeKpiMetrics,
  computeTrendSeries,
  computeOrderStatusDistribution,
  formatMoney
} from '../utils/dashboardAnalytics';
import { FilterToolbar } from '../components/FilterToolbar';
import { KpiCard } from '../components/KpiCard';
import { RevenueSalesLineChart } from '../components/charts/RevenueSalesLineChart';
import { OrderStatusPieChart } from '../components/charts/OrderStatusPieChart';
import { RecentOrdersTable } from '../components/RecentOrdersTable';

export const Dashboard = () => {
  const {
    orders,
    filteredOrders,
    filters,
    currency,
    updateFilter,
    updateOrderStatus
  } = useOrders();

  const kpis = useMemo(
    () => computeKpiMetrics(filteredOrders, orders, filters),
    [filteredOrders, orders, filters]
  );

  const trendSeries = useMemo(
    () => computeTrendSeries(filteredOrders),
    [filteredOrders]
  );

  const statusData = useMemo(
    () => computeOrderStatusDistribution(filteredOrders),
    [filteredOrders]
  );

  return (
    <Stack spacing={2.5}>
      {/* Page Heading */}
      <Box>
        <Typography variant="h4" fontSize={{ xs: '1.5rem', sm: '1.85rem' }}>
          Order Management Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Real-time revenue, sales velocity, order fulfillment status, and customer activity powered by Material UI &amp; Recharts.
        </Typography>
      </Box>

      {/* Filter Toolbar: Date Range / Category / Status */}
      <FilterToolbar />

      {/* 4 Core Metric Widgets: Revenue, Sales, Orders, Customers */}
      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Revenue"
            value={formatMoney(kpis.revenue, currency)}
            subtext={`Avg order value: ${formatMoney(kpis.avgOrderValue, currency)}`}
            icon={<AttachMoney />}
            accentColor="#10b981"
            delta={kpis.revenueDelta}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Sales (Units Sold)"
            value={kpis.salesUnits.toLocaleString()}
            subtext={`Across ${kpis.totalOrders - kpis.cancelledOrders} fulfilled/active orders`}
            icon={<Inventory2 />}
            accentColor="#06b6d4"
            delta={kpis.salesDelta}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Orders"
            value={kpis.totalOrders.toLocaleString()}
            subtext={`${kpis.completionRate}% completed (${kpis.completedOrders} delivered)`}
            icon={<ShoppingCart />}
            accentColor="#6366f1"
            delta={kpis.ordersDelta}
            progress={kpis.completionRate}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Customers"
            value={kpis.uniqueCustomers.toLocaleString()}
            subtext={`${kpis.repeatCustomers} repeat buyers in range`}
            icon={<Groups />}
            accentColor="#8b5cf6"
            progress={
              kpis.uniqueCustomers > 0
                ? Math.round((kpis.repeatCustomers / kpis.uniqueCustomers) * 100)
                : 0
            }
          />
        </Grid>
      </Grid>

      {/* Charts Row: Revenue / Sales Trend Line Chart + Order Status Pie Chart */}
      <Grid container spacing={2.25}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <RevenueSalesLineChart data={trendSeries} currency={currency} />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <OrderStatusPieChart
            data={statusData}
            currency={currency}
            activeStatus={filters.status}
            onSelectStatus={(st) => updateFilter('status', st)}
          />
        </Grid>
      </Grid>

      {/* Recent Orders Widget */}
      <RecentOrdersTable
        orders={filteredOrders}
        currency={currency}
        title="Recent Orders"
        subtitle="Latest matching orders with colored status indicators — click any row to inspect or change status"
        maxRows={8}
        showViewAllLink
        onUpdateStatus={updateOrderStatus}
        onFilterByStatus={(st) =>
          updateFilter('status', filters.status === st ? 'All' : st)
        }
      />
    </Stack>
  );
};
