import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulated asynchronous checkout operation using createAsyncThunk().
 */
export const placeOrderAsync = createAsyncThunk(
  'orders/placeOrderAsync',
  async (
    { items, pricing, shipping, paymentMethod, user, simulateFailure = false, delayMs = 650 },
    { rejectWithValue }
  ) => {
    await delay(delayMs);

    if (simulateFailure) {
      return rejectWithValue('Simulated payment gateway timeout. Please retry checkout.');
    }

    if (!Array.isArray(items) || items.length === 0) {
      return rejectWithValue('Cannot place an order with an empty cart.');
    }

    if (!shipping?.fullName?.trim() || !shipping?.address?.trim() || !shipping?.city?.trim()) {
      return rejectWithValue('Complete shipping name, address, and city before placing your order.');
    }

    const now = new Date();
    const orderId = `ORD-${now.getFullYear().toString().slice(-2)}${String(Date.now()).slice(-6)}`;

    return {
      id: orderId,
      userId: user?.id || 'guest',
      userEmail: user?.email || shipping.email || 'guest@storeflow.dev',
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        image: item.image,
        category: item.category,
        quantity: item.quantity
      })),
      pricing: { ...pricing },
      shipping: { ...shipping },
      paymentMethod: paymentMethod || 'Credit Card',
      status: 'Confirmed',
      createdAt: now.toISOString()
    };
  }
);

const initialState = {
  history: [],
  checkoutStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  checkoutError: null,
  lastConfirmedOrderId: null
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetCheckoutState(state) {
      state.checkoutStatus = 'idle';
      state.checkoutError = null;
    },
    clearOrderHistory(state) {
      state.history = [];
      state.lastConfirmedOrderId = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrderAsync.pending, (state) => {
        state.checkoutStatus = 'loading';
        state.checkoutError = null;
      })
      .addCase(placeOrderAsync.fulfilled, (state, action) => {
        state.checkoutStatus = 'succeeded';
        state.history.unshift(action.payload);
        state.lastConfirmedOrderId = action.payload.id;
      })
      .addCase(placeOrderAsync.rejected, (state, action) => {
        state.checkoutStatus = 'failed';
        state.checkoutError =
          action.payload || action.error?.message || 'Checkout failed unexpectedly.';
      });
  }
});

export const { resetCheckoutState, clearOrderHistory } = ordersSlice.actions;

export const selectOrderHistory = (state) => state.orders.history;
export const selectOrderById = (state, orderId) =>
  state.orders.history.find((o) => o.id === orderId) || null;

export default ordersSlice.reducer;
