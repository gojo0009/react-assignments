import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Select,
  MenuItem,
  Chip,
  Snackbar,
  Alert,
  Tooltip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  ShoppingBag,
  People,
  AddCircleOutline,
  DarkMode,
  LightMode,
  RestartAlt,
  Insights
} from '@mui/icons-material';
import { useOrders } from '../context/OrderContext';
import { ORDER_STATUSES, STATUS_CONFIG } from '../utils/statusConfig';
import { NewOrderDialog } from './NewOrderDialog';

const DRAWER_WIDTH = 256;

export const DashboardLayout = () => {
  const {
    orders,
    filteredOrders,
    filters,
    themeMode,
    currency,
    snackbar,
    updateFilter,
    addOrder,
    resetDemoOrders,
    toggleThemeMode,
    setCurrency,
    closeSnackbar
  } = useOrders();

  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  const statusCounts = ORDER_STATUSES.reduce((acc, st) => {
    acc[st] = orders.filter((o) => o.status === st).length;
    return acc;
  }, {});

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
      {/* Brand */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 1, py: 0.75, mb: 2 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '11px',
            background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
          }}
        >
          <Insights fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} lineHeight={1.1}>
            OrderFlow Pro
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            OMS Analytics
          </Typography>
        </Box>
      </Box>

      {/* Main Nav */}
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 1.2, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.09em' }}
      >
        Workspace
      </Typography>
      <List sx={{ py: 0.5 }}>
        {[
          { to: '/dashboard', label: 'Analytics Overview', icon: <DashboardIcon fontSize="small" /> },
          { to: '/orders', label: 'All Orders', icon: <ShoppingBag fontSize="small" />, badge: filteredOrders.length },
          { to: '/customers', label: 'Customers', icon: <People fontSize="small" /> }
        ].map((item) => {
          const active = location.pathname === item.to;
          return (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              selected={active}
              sx={{
                borderRadius: '11px',
                mb: 0.5,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(99, 102, 241, 0.18)',
                  color: 'primary.light',
                  '& .MuiListItemIcon-root': { color: 'primary.light' }
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { fontSize: '0.88rem', fontWeight: active ? 700 : 500 } }}
              />
              {item.badge !== undefined && (
                <Chip
                  size="small"
                  label={item.badge}
                  sx={{ height: 20, fontSize: '0.7rem', fontFamily: "'JetBrains Mono', monospace" }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ my: 1.5 }} />

      {/* Live Order Status Quick-Filters */}
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 1.2, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.09em' }}
      >
        Order Statuses
      </Typography>
      <List sx={{ py: 0.5 }}>
        {ORDER_STATUSES.map((st) => {
          const meta = STATUS_CONFIG[st];
          const isSelected = filters.status === st;
          return (
            <ListItemButton
              key={st}
              selected={isSelected}
              onClick={() => {
                updateFilter('status', isSelected ? 'All' : st);
                setMobileOpen(false);
              }}
              sx={{ borderRadius: '10px', py: 0.7, mb: 0.35 }}
            >
              <Box
                sx={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  backgroundColor: meta.color,
                  boxShadow: `0 0 8px ${meta.color}`,
                  mr: 1.5
                }}
              />
              <ListItemText
                primary={st}
                slotProps={{ primary: { fontSize: '0.84rem', fontWeight: isSelected ? 700 : 500 } }}
              />
              <Typography
                variant="caption"
                sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: meta.color }}
              >
                {statusCounts[st]}
              </Typography>
            </ListItemButton>
          );
        })}
      </List>

      {/* Bottom Data Controls */}
      <Box sx={{ mt: 'auto', pt: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<RestartAlt fontSize="small" />}
          onClick={resetDemoOrders}
          sx={{ borderColor: 'divider', color: 'text.secondary' }}
        >
          Reset Demo Orders
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Responsive Left Sidebar Drawer */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' }
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' }
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Right Main Shell */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(17, 24, 39, 0.85)' : 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(14px)',
            borderBottom: '1px solid',
            borderColor: 'divider',
            color: 'text.primary'
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconButton
                color="inherit"
                edge="start"
                onClick={() => setMobileOpen(true)}
                sx={{ display: { md: 'none' } }}
                aria-label="Open menu"
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="subtitle1" fontWeight={700} noWrap>
                Order Management Analytics
              </Typography>
              <Chip
                size="small"
                label="MUI + Recharts"
                color="primary"
                variant="outlined"
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, fontSize: '0.7rem', fontWeight: 700 }}
              />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Select
                size="small"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Currency selector"
                sx={{ height: 34, fontSize: '0.8rem', fontWeight: 700 }}
              >
                <MenuItem value="USD">USD ($)</MenuItem>
                <MenuItem value="INR">INR (₹)</MenuItem>
              </Select>

              <Tooltip title={`Switch to ${themeMode === 'dark' ? 'Light' : 'Dark'} Mode`}>
                <IconButton onClick={toggleThemeMode} color="inherit" size="small" aria-label="Toggle theme">
                  {themeMode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                size="small"
                startIcon={<AddCircleOutline fontSize="small" />}
                onClick={() => setNewOrderOpen(true)}
              >
                New Order
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Active Page Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3 },
            maxWidth: 1460,
            width: '100%',
            mx: 'auto'
          }}
        >
          <Outlet />
        </Box>

        <Box
          component="footer"
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            py: 1.5,
            px: 3,
            textAlign: 'center',
            color: 'text.secondary',
            fontSize: '0.8rem'
          }}
        >
          <strong>OrderFlow Pro</strong> &bull; Order Management Dashboard &bull; Built with Material UI &amp; Recharts
        </Box>
      </Box>

      {/* Add Order Dialog */}
      <NewOrderDialog
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        onCreate={addOrder}
      />

      {/* Global Notification Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3200}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={closeSnackbar} severity={snackbar.severity || 'success'} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
