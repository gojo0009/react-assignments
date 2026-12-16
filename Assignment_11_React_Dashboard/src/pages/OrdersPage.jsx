import React from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { useOrders } from '../context/OrderContext';
import { FilterToolbar } from '../components/FilterToolbar';
import { RecentOrdersTable } from '../components/RecentOrdersTable';

export const OrdersPage = () => {
  const { filteredOrders, filters, currency, updateFilter, updateOrderStatus } = useOrders();

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" fontSize={{ xs: '1.5rem', sm: '1.85rem' }}>
          Orders Directory
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Filter, sort, inspect, and update order statuses across your entire order management ledger.
        </Typography>
      </Box>

      <FilterToolbar />

      <RecentOrdersTable
        orders={filteredOrders}
        currency={currency}
        title="All Orders"
        subtitle="Paginated sortable order table — click any row to inspect or update fulfillment status"
        onUpdateStatus={updateOrderStatus}
        onFilterByStatus={(st) =>
          updateFilter('status', filters.status === st ? 'All' : st)
        }
      />
    </Stack>
  );
};
