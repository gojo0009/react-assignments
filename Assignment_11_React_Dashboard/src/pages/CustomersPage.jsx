import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Stack,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip
} from '@mui/material';
import { People } from '@mui/icons-material';
import { useOrders } from '../context/OrderContext';
import {
  computeCustomerSummaries,
  formatDisplayDate,
  formatMoney
} from '../utils/dashboardAnalytics';
import { getCategoryColor } from '../utils/statusConfig';
import { FilterToolbar } from '../components/FilterToolbar';
import { StatusBadge } from '../components/StatusBadge';

export const CustomersPage = () => {
  const { filteredOrders, currency } = useOrders();

  const customers = useMemo(
    () => computeCustomerSummaries(filteredOrders),
    [filteredOrders]
  );

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" fontSize={{ xs: '1.5rem', sm: '1.85rem' }}>
          Customer Analytics
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
          Top customers ranked by net revenue contribution within the active date, category, and status filters.
        </Typography>
      </Box>

      <FilterToolbar />

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, pb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <People color="primary" fontSize="small" />
            <Typography variant="h6" fontSize="1.08rem">
              Active Customers
            </Typography>
            <Chip
              size="small"
              label={`${customers.length} customers`}
              sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', fontWeight: 700 }}
            />
          </Box>

          {customers.length === 0 ? (
            <Box sx={{ p: 5, textAlign: 'center', color: 'text.secondary' }}>
              No customer records match the current filter selection.
            </Box>
          ) : (
            <TableContainer>
              <Table size="small" aria-label="Customers analytics table">
                <TableHead>
                  <TableRow>
                    <TableCell>Customer</TableCell>
                    <TableCell>City</TableCell>
                    <TableCell>Top Category</TableCell>
                    <TableCell align="center">Orders</TableCell>
                    <TableCell align="center">Units Bought</TableCell>
                    <TableCell>Last Order</TableCell>
                    <TableCell>Latest Status</TableCell>
                    <TableCell align="right">Total Spend</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {customers.map((cus) => {
                    const catColor = getCategoryColor(cus.topCategory);
                    const initials = cus.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <TableRow key={cus.customerId} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                fontSize: '0.74rem',
                                fontWeight: 800,
                                bgcolor: 'rgba(99, 102, 241, 0.2)',
                                color: '#818cf8'
                              }}
                            >
                              {initials}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={700}>{cus.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{cus.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>{cus.city}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={cus.topCategory}
                            sx={{
                              height: 22,
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: catColor,
                              backgroundColor: `${catColor}1e`
                            }}
                          />
                        </TableCell>
                        <TableCell align="center" sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                          {cus.orderCount}
                        </TableCell>
                        <TableCell align="center" sx={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          {cus.unitsBought}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                          {formatDisplayDate(cus.latestDate)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={cus.latestStatus} size="small" />
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, color: '#34d399' }}
                        >
                          {formatMoney(cus.totalSpent, currency)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
};
