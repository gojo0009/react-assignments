import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Avatar,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider
} from '@mui/material';
import { Visibility, ArrowForward, ReceiptLong } from '@mui/icons-material';
import { StatusBadge } from './StatusBadge';
import { ORDER_STATUSES, STATUS_CONFIG, getCategoryColor } from '../utils/statusConfig';
import { formatDisplayDate, formatMoney } from '../utils/dashboardAnalytics';

const getInitials = (name = '') =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const RecentOrdersTable = ({
  orders = [],
  currency = 'USD',
  title = 'Recent Orders',
  subtitle = 'Click any order to inspect details or update status',
  maxRows = null,
  showViewAllLink = false,
  onUpdateStatus = null,
  onFilterByStatus = null
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(maxRows || 10);
  const [orderBy, setOrderBy] = useState('date');
  const [orderDir, setOrderDir] = useState('desc');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const handleSort = (column) => {
    const isAsc = orderBy === column && orderDir === 'asc';
    setOrderDir(isAsc ? 'desc' : 'asc');
    setOrderBy(column);
  };

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      let cmp = 0;
      if (orderBy === 'amount') cmp = a.amount - b.amount;
      else if (orderBy === 'quantity') cmp = a.quantity - b.quantity;
      else if (orderBy === 'customerName') cmp = a.customerName.localeCompare(b.customerName);
      else if (orderBy === 'status') cmp = a.status.localeCompare(b.status);
      else cmp = a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
      return orderDir === 'asc' ? cmp : -cmp;
    });
  }, [orders, orderBy, orderDir]);

  const safePage = page * rowsPerPage >= sortedOrders.length ? 0 : page;
  const visibleRows = maxRows
    ? sortedOrders.slice(0, maxRows)
    : sortedOrders.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage);

  return (
    <>
      <Card>
        <CardContent sx={{ p: 0 }}>
          {/* Header */}
          <Box
            sx={{
              p: 2.5,
              pb: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ReceiptLong color="primary" fontSize="small" />
                <Typography variant="h6" fontSize="1.08rem">
                  {title}
                </Typography>
                <Chip
                  size="small"
                  label={`${orders.length} records`}
                  sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', fontWeight: 700 }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            </Box>

            {showViewAllLink && (
              <Button
                component={Link}
                to="/orders"
                size="small"
                variant="outlined"
                endIcon={<ArrowForward fontSize="small" />}
              >
                Explore All Orders
              </Button>
            )}
          </Box>

          {/* Table */}
          {visibleRows.length === 0 ? (
            <Box sx={{ p: 5, textAlign: 'center', color: 'text.secondary' }}>
              <Typography variant="subtitle1" fontWeight={700} color="text.primary" gutterBottom>
                No Orders Match Active Filters
              </Typography>
              <Typography variant="body2">
                Try expanding the Date Range or clearing Category / Status filters.
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small" aria-label="Recent orders table">
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === 'customerName'}
                        direction={orderBy === 'customerName' ? orderDir : 'asc'}
                        onClick={() => handleSort('customerName')}
                      >
                        Customer
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Product &amp; Category</TableCell>
                    <TableCell align="center">
                      <TableSortLabel
                        active={orderBy === 'quantity'}
                        direction={orderBy === 'quantity' ? orderDir : 'desc'}
                        onClick={() => handleSort('quantity')}
                      >
                        Units
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === 'date'}
                        direction={orderBy === 'date' ? orderDir : 'desc'}
                        onClick={() => handleSort('date')}
                      >
                        Date
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right">
                      <TableSortLabel
                        active={orderBy === 'amount'}
                        direction={orderBy === 'amount' ? orderDir : 'desc'}
                        onClick={() => handleSort('amount')}
                      >
                        Revenue
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={orderBy === 'status'}
                        direction={orderBy === 'status' ? orderDir : 'asc'}
                        onClick={() => handleSort('status')}
                      >
                        Status
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="center">Inspect</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleRows.map((order) => {
                    const catColor = getCategoryColor(order.category);
                    return (
                      <TableRow
                        key={order.id}
                        hover
                        onClick={() => setSelectedOrderId(order.id)}
                        sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
                      >
                        <TableCell sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: '0.82rem' }}>
                          {order.id}
                        </TableCell>

                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                            <Avatar
                              sx={{
                                width: 30,
                                height: 30,
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                bgcolor: `${catColor}28`,
                                color: catColor
                              }}
                            >
                              {getInitials(order.customerName)}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600} noWrap>
                                {order.customerName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" noWrap>
                                {order.city}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 230 }}>
                            {order.productName}
                          </Typography>
                          <Chip
                            size="small"
                            label={order.category}
                            sx={{
                              mt: 0.35,
                              height: 20,
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: catColor,
                              backgroundColor: `${catColor}1c`
                            }}
                          />
                        </TableCell>

                        <TableCell align="center" sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
                          {order.quantity}
                        </TableCell>

                        <TableCell sx={{ fontSize: '0.82rem', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                          {formatDisplayDate(order.date)}
                        </TableCell>

                        <TableCell
                          align="right"
                          sx={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontWeight: 800,
                            color: order.status === 'Cancelled' ? 'text.secondary' : 'text.primary',
                            textDecoration: order.status === 'Cancelled' ? 'line-through' : 'none'
                          }}
                        >
                          {formatMoney(order.amount, currency)}
                        </TableCell>

                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <StatusBadge
                            status={order.status}
                            size="small"
                            onClick={onFilterByStatus ? () => onFilterByStatus(order.status) : null}
                          />
                        </TableCell>

                        <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                          <IconButton
                            size="small"
                            onClick={() => setSelectedOrderId(order.id)}
                            aria-label={`View order ${order.id}`}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {!maxRows && sortedOrders.length > 0 && (
            <TablePagination
              component="div"
              count={sortedOrders.length}
              page={safePage}
              onPageChange={(_, nextPage) => setPage(nextPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 20, 30, 50]}
            />
          )}
        </CardContent>
      </Card>

      {/* Order Detail & Live Status Update Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        maxWidth="xs"
        fullWidth
      >
        {selectedOrder && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
              <Typography variant="h6" sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800 }}>
                {selectedOrder.id}
              </Typography>
              <StatusBadge status={selectedOrder.status} />
            </DialogTitle>

            <DialogContent dividers>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Customer</Typography>
                  <Typography variant="body1" fontWeight={700}>{selectedOrder.customerName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selectedOrder.customerEmail} &bull; {selectedOrder.city}
                  </Typography>
                </Box>

                <Divider />

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Product</Typography>
                    <Typography variant="body2" fontWeight={600}>{selectedOrder.productName}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Category</Typography>
                    <Typography variant="body2" fontWeight={600}>{selectedOrder.category}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Order Date</Typography>
                    <Typography variant="body2" fontWeight={600}>{formatDisplayDate(selectedOrder.date)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Payment Method</Typography>
                    <Typography variant="body2" fontWeight={600}>{selectedOrder.paymentMethod}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Units Sold</Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      {selectedOrder.quantity} &times; {formatMoney(selectedOrder.unitPrice, currency)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Total Revenue</Typography>
                    <Typography variant="body1" fontWeight={800} color="primary.light" sx={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      {formatMoney(selectedOrder.amount, currency)}
                    </Typography>
                  </Box>
                </Box>

                {onUpdateStatus && (
                  <>
                    <Divider />
                    <FormControl size="small" fullWidth>
                      <InputLabel id="update-order-status-label">Update Order Status</InputLabel>
                      <Select
                        labelId="update-order-status-label"
                        label="Update Order Status"
                        value={selectedOrder.status}
                        onChange={(e) => onUpdateStatus(selectedOrder.id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <MenuItem key={st} value={st}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: STATUS_CONFIG[st].color
                                }}
                              />
                              <span>{st}</span>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </>
                )}
              </Box>
            </DialogContent>

            <DialogActions sx={{ px: 2.5, py: 1.5 }}>
              <Button onClick={() => setSelectedOrderId(null)} variant="contained" size="small">
                Done
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
};
