import { createSlice } from '@reduxjs/toolkit';
import { placeOrderAsync } from './ordersSlice';

export const COUPON_CATALOG = {
  SAVE10: {
    code: 'SAVE10',
    type: 'percent',
    value: 10,
    minSubtotal: 0,
    description: '10% off entire cart'
  },
  MEGA20: {
    code: 'MEGA20',
    type: 'percent',
    value: 20,
    minSubtotal: 100,
    description: '20% off orders $100+'
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'shipping',
    value: 0,
    minSubtotal: 0,
    description: 'Free express shipping on any order'
  }
};

const initialState = {
  items: [],
  couponCode: null,
  couponError: null,
  currency: 'USD'
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload?.product
        ? action.payload
        : { product: action.payload, quantity: 1 };
      if (!product || !product.id) return;

      const safeQty = Math.max(1, Number(quantity) || 1);
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + safeQty);
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price) || 0,
          image: product.image,
          category: product.category,
          rating: product.rating || null,
          quantity: Math.min(99, safeQty)
        });
      }
      state.couponError = null;
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
        return;
      }
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity = Math.min(99, Math.floor(qty));
      }
    },
    incrementQuantity(state, action) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity = Math.min(99, existing.quantity + 1);
      }
    },
    decrementQuantity(state, action) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (!existing) return;
      if (existing.quantity <= 1) {
        state.items = state.items.filter((item) => item.id !== action.payload);
      } else {
        existing.quantity -= 1;
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    applyCoupon(state, action) {
      const code = String(action.payload || '').trim().toUpperCase();
      if (!code) {
        state.couponError = 'Enter a promo code (SAVE10, MEGA20, or FREESHIP).';
        return;
      }
      const rule = COUPON_CATALOG[code];
      if (!rule) {
        state.couponError = `Promo code "${code}" is invalid. Try SAVE10, MEGA20, or FREESHIP.`;
        return;
      }
      const subtotal = state.items.reduce((s, item) => s + item.price * item.quantity, 0);
      if (rule.minSubtotal > 0 && subtotal < rule.minSubtotal) {
        state.couponError = `${code} requires a minimum subtotal of $${rule.minSubtotal}.`;
        return;
      }
      state.couponCode = rule.code;
      state.couponError = null;
    },
    removeCoupon(state) {
      state.couponCode = null;
      state.couponError = null;
    },
    setCurrencyPreference(state, action) {
      state.currency = action.payload || 'USD';
    },
    clearCart(state) {
      state.items = [];
      state.couponCode = null;
      state.couponError = null;
    }
  },
  extraReducers: (builder) => {
    // Automatically empty the cart when async checkout completes successfully
    builder.addCase(placeOrderAsync.fulfilled, (state) => {
      state.items = [];
      state.couponCode = null;
      state.couponError = null;
    });
  }
});

export const {
  addToCart,
  updateQuantity,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  setCurrencyPreference,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
