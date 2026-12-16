export const ORDER_STATUSES = ['Completed', 'Processing', 'Pending', 'Cancelled'];

export const STATUS_CONFIG = {
  Completed: {
    label: 'Completed',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.38)',
    description: 'Delivered and payment settled'
  },
  Processing: {
    label: 'Processing',
    color: '#3b82f6',
    bg: 'rgba(59, 130, 246, 0.15)',
    border: 'rgba(59, 130, 246, 0.38)',
    description: 'Packed and in fulfillment transit'
  },
  Pending: {
    label: 'Pending',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.15)',
    border: 'rgba(245, 158, 11, 0.38)',
    description: 'Awaiting payment verification or dispatch'
  },
  Cancelled: {
    label: 'Cancelled',
    color: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.15)',
    border: 'rgba(244, 63, 94, 0.38)',
    description: 'Order cancelled or refunded'
  }
};

export const ORDER_CATEGORIES = [
  { name: 'Electronics', color: '#6366f1' },
  { name: 'Apparel', color: '#ec4899' },
  { name: 'Home & Kitchen', color: '#f97316' },
  { name: 'Accessories', color: '#06b6d4' },
  { name: 'Fitness', color: '#10b981' },
  { name: 'Books & Media', color: '#a855f7' }
];

export const getStatusMeta = (status) => {
  return STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
};

export const getCategoryColor = (category) => {
  return ORDER_CATEGORIES.find((c) => c.name === category)?.color || '#94a3b8';
};
