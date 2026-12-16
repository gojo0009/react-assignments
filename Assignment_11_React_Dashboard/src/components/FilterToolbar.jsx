import React from 'react';
import {
  Paper,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  InputAdornment,
  Stack,
  Typography,
  Chip
} from '@mui/material';
import { Search, RestartAlt, FilterList } from '@mui/icons-material';
import { useOrders } from '../context/OrderContext';
import { ORDER_CATEGORIES, ORDER_STATUSES, STATUS_CONFIG } from '../utils/statusConfig';

export const FilterToolbar = () => {
  const { filters, filteredOrders, orders, updateFilter, applyDatePreset, resetFilters } = useOrders();

  const hasCustomFilters =
    filters.preset !== '30d' ||
    filters.category !== 'All' ||
    filters.status !== 'All' ||
    Boolean(filters.search);

  return (
    <Paper sx={{ p: 2.25, borderRadius: '16px' }}>
      <Stack spacing={2}>
        {/* Top Row: Title + Quick Date Range Presets + Match Counter */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterList fontSize="small" color="primary" />
            <Typography variant="subtitle2" fontWeight={700}>
              Analytics Filters (Date Range / Category / Status)
            </Typography>
            <Chip
              size="small"
              label={`${filteredOrders.length} of ${orders.length} orders`}
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.72rem',
                fontWeight: 700
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={filters.preset}
              onChange={(_, val) => val && applyDatePreset(val)}
              aria-label="Date range presets"
            >
              <ToggleButton value="7d" sx={{ px: 1.5, fontSize: '0.76rem' }}>
                Last 7D
              </ToggleButton>
              <ToggleButton value="30d" sx={{ px: 1.5, fontSize: '0.76rem' }}>
                Last 30D
              </ToggleButton>
              <ToggleButton value="90d" sx={{ px: 1.5, fontSize: '0.76rem' }}>
                Last 90D
              </ToggleButton>
              <ToggleButton value="all" sx={{ px: 1.5, fontSize: '0.76rem' }}>
                All Time
              </ToggleButton>
            </ToggleButtonGroup>

            {hasCustomFilters && (
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<RestartAlt fontSize="small" />}
                onClick={resetFilters}
              >
                Reset
              </Button>
            )}
          </Box>
        </Box>

        {/* Controls Grid: Search, Start Date, End Date, Category, Status */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: '1.6fr 1fr 1fr 1fr 1fr'
            },
            gap: 1.5
          }}
        >
          <TextField
            size="small"
            placeholder="Search order ID, customer, product..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                )
              }
            }}
          />

          <TextField
            size="small"
            type="date"
            label="Start Date"
            value={filters.startDate}
            onChange={(e) => updateFilter('startDate', e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <TextField
            size="small"
            type="date"
            label="End Date"
            value={filters.endDate}
            onChange={(e) => updateFilter('endDate', e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          <FormControl size="small" fullWidth>
            <InputLabel id="filter-category-label">Category</InputLabel>
            <Select
              labelId="filter-category-label"
              label="Category"
              value={filters.category}
              onChange={(e) => updateFilter('category', e.target.value)}
            >
              <MenuItem value="All">All Categories</MenuItem>
              {ORDER_CATEGORIES.map((cat) => (
                <MenuItem key={cat.name} value={cat.name}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: cat.color
                      }}
                    />
                    <span>{cat.name}</span>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" fullWidth>
            <InputLabel id="filter-status-label">Order Status</InputLabel>
            <Select
              labelId="filter-status-label"
              label="Order Status"
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
            >
              <MenuItem value="All">All Statuses</MenuItem>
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
        </Box>

        {/* Quick Colored Status Filter Indicators */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ mr: 0.5 }}>
            Quick Status:
          </Typography>
          <Chip
            size="small"
            label="All"
            onClick={() => updateFilter('status', 'All')}
            variant={filters.status === 'All' ? 'filled' : 'outlined'}
            color={filters.status === 'All' ? 'primary' : 'default'}
            sx={{ fontWeight: 700 }}
          />
          {ORDER_STATUSES.map((st) => {
            const meta = STATUS_CONFIG[st];
            const selected = filters.status === st;
            return (
              <Chip
                key={st}
                size="small"
                onClick={() => updateFilter('status', selected ? 'All' : st)}
                label={
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: meta.color,
                        boxShadow: `0 0 6px ${meta.color}`
                      }}
                    />
                    <span>{st}</span>
                  </Box>
                }
                sx={{
                  fontWeight: 700,
                  color: selected ? meta.color : 'text.secondary',
                  backgroundColor: selected ? meta.bg : 'transparent',
                  border: `1px solid ${selected ? meta.border : 'rgba(148,163,184,0.28)'}`
                }}
              />
            );
          })}
        </Box>
      </Stack>
    </Paper>
  );
};
