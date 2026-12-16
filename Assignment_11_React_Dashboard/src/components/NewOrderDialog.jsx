import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography
} from '@mui/material';
import { ORDER_CATEGORIES, ORDER_STATUSES, STATUS_CONFIG } from '../utils/statusConfig';
import { formatISODate } from '../utils/dashboardAnalytics';

export const NewOrderDialog = ({ open, onClose, onCreate }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [city, setCity] = useState('Kolkata');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('199');
  const [date, setDate] = useState(() => formatISODate(new Date()));
  const [status, setStatus] = useState('Processing');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !productName.trim()) {
      setError('Customer name and product name are required.');
      return;
    }
    if (Number(quantity) <= 0 || Number(unitPrice) <= 0) {
      setError('Quantity and unit price must be positive values.');
      return;
    }

    onCreate({
      customerName,
      customerEmail,
      city,
      productName,
      category,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      date,
      status,
      paymentMethod
    });

    setCustomerName('');
    setCustomerEmail('');
    setProductName('');
    setQuantity('1');
    setUnitPrice('199');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 800 }}>Create New Order</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, pt: 0.5 }}>
            <TextField
              size="small"
              label="Customer Name *"
              value={customerName}
              onChange={(e) => { setCustomerName(e.target.value); setError(''); }}
              placeholder="e.g., Rohan Verma"
            />
            <TextField
              size="small"
              label="Customer Email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="rohan@example.com"
            />
            <TextField
              size="small"
              label="Product Name *"
              value={productName}
              onChange={(e) => { setProductName(e.target.value); setError(''); }}
              placeholder="e.g., Mechanical Keyboard Pro"
              sx={{ gridColumn: { sm: 'span 2' } }}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Category</InputLabel>
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                {ORDER_CATEGORIES.map((c) => (
                  <MenuItem key={c.name} value={c.name}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth>
              <InputLabel>Order Status</InputLabel>
              <Select label="Order Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                {ORDER_STATUSES.map((st) => (
                  <MenuItem key={st} value={st}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: STATUS_CONFIG[st].color }} />
                      <span>{st}</span>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size="small"
              type="number"
              label="Units (Sales) *"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              slotProps={{ htmlInput: { min: 1 } }}
            />
            <TextField
              size="small"
              type="number"
              label="Unit Price (USD) *"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              slotProps={{ htmlInput: { min: 1 } }}
            />
            <TextField
              size="small"
              type="date"
              label="Order Date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Payment Method</InputLabel>
              <Select label="Payment Method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                {['Credit Card', 'UPI', 'Debit Card', 'Net Banking', 'PayPal'].map((m) => (
                  <MenuItem key={m} value={m}>{m}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size="small"
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              sx={{ gridColumn: { sm: 'span 2' } }}
            />
          </Box>
          {error && (
            <Typography color="error" variant="caption" sx={{ display: 'block', mt: 1.5, fontWeight: 600 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained">Add Order</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
