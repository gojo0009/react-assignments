import { describe, it, expect, beforeEach } from 'vitest';
import { createAppStore } from '../index';
import { loginUserAsync, logout } from '../slices/authSlice';
import { placeOrderAsync } from '../slices/ordersSlice';
import { addToCart } from '../slices/cartSlice';
import { clearTelemetryLogs, getTelemetrySnapshot } from '../middleware/actionTelemetry';
import { loadPersistedState, PERSIST_STORAGE_KEY } from '../middleware/persistenceMiddleware';

// In-memory localStorage mock for Node Vitest environment
const makeMemoryStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear()
  };
};

describe('Async auth/orders flows & Custom Redux Middleware', () => {
  beforeEach(() => {
    clearTelemetryLogs();
    globalThis.localStorage = makeMemoryStorage();
  });

  it('handles loginUserAsync fulfilled, rejected, and logout transitions', async () => {
    const store = createAppStore();

    // Rejected login
    const bad = await store.dispatch(
      loginUserAsync({ email: 'wrong@test.com', password: 'bad', delayMs: 5 })
    );
    expect(loginUserAsync.rejected.match(bad)).toBe(true);
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.error).toMatch(/Invalid email or password/i);

    // Fulfilled login
    const ok = await store.dispatch(
      loginUserAsync({ email: 'shopper@storeflow.dev', password: 'Shop@123', delayMs: 5 })
    );
    expect(loginUserAsync.fulfilled.match(ok)).toBe(true);
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user.email).toBe('shopper@storeflow.dev');

    // Logout
    store.dispatch(logout());
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.token).toBeNull();
  });

  it('handles simulated checkout failure via placeOrderAsync.rejected', async () => {
    const store = createAppStore();
    const res = await store.dispatch(
      placeOrderAsync({
        items: [{ id: 1, title: 'Item', price: 50, quantity: 1 }],
        pricing: { subtotal: 50, finalPrice: 64.99 },
        shipping: { fullName: 'A', address: 'B', city: 'C' },
        simulateFailure: true,
        delayMs: 5
      })
    );

    expect(placeOrderAsync.rejected.match(res)).toBe(true);
    expect(store.getState().orders.checkoutStatus).toBe('failed');
    expect(store.getState().orders.checkoutError).toMatch(/timeout/i);
  });

  it('logs sync and async actions via custom actionLoggerMiddleware', async () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: { id: 9, title: 'Mouse', price: 25 }, quantity: 1 }));
    await store.dispatch(
      loginUserAsync({ email: 'shopper@storeflow.dev', password: 'Shop@123', delayMs: 5 })
    );

    const { stats, logs } = getTelemetrySnapshot();
    expect(stats.total).toBeGreaterThanOrEqual(3);
    expect(stats.sync).toBeGreaterThanOrEqual(1);
    expect(stats.pending).toBeGreaterThanOrEqual(1);
    expect(stats.fulfilled).toBeGreaterThanOrEqual(1);
    expect(logs.some((l) => l.type === 'cart/addToCart')).toBe(true);
  });

  it('persists cart and auth session across store restarts via persistenceMiddleware', async () => {
    const storeA = createAppStore();
    storeA.dispatch(
      addToCart({ product: { id: 7, title: 'Backpack', price: 65, category: 'men' }, quantity: 2 })
    );
    await storeA.dispatch(
      loginUserAsync({ email: 'shopper@storeflow.dev', password: 'Shop@123', delayMs: 5 })
    );

    expect(globalThis.localStorage.getItem(PERSIST_STORAGE_KEY)).toBeTruthy();

    // Hydrate a brand-new Redux store instance simulating browser refresh
    const rehydrated = loadPersistedState();
    const storeB = createAppStore(rehydrated);

    expect(storeB.getState().cart.items).toHaveLength(1);
    expect(storeB.getState().cart.items[0].quantity).toBe(2);
    expect(storeB.getState().auth.isAuthenticated).toBe(true);
    expect(storeB.getState().auth.user.email).toBe('shopper@storeflow.dev');
  });
});
