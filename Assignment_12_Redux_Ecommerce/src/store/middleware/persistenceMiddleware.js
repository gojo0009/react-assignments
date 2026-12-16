export const PERSIST_STORAGE_KEY = 'storeflow_redux_state_v1';

const hasStorage = () => {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
};

/**
 * Hydrates persisted cart, preferences, simulated auth session, and order history
 * from localStorage when initializing configureStore().
 */
export const loadPersistedState = () => {
  if (!hasStorage()) return undefined;

  try {
    const raw = localStorage.getItem(PERSIST_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);

    const preloaded = {};
    if (parsed.cart && Array.isArray(parsed.cart.items)) {
      preloaded.cart = {
        items: parsed.cart.items,
        couponCode: parsed.cart.couponCode || null,
        couponError: null,
        currency: parsed.cart.currency || 'USD'
      };
    }
    if (parsed.auth && parsed.auth.isAuthenticated && parsed.auth.user && parsed.auth.token) {
      preloaded.auth = {
        user: parsed.auth.user,
        token: parsed.auth.token,
        isAuthenticated: true,
        status: 'succeeded',
        error: null
      };
    }
    if (parsed.orders && Array.isArray(parsed.orders.history)) {
      preloaded.orders = {
        history: parsed.orders.history,
        checkoutStatus: 'idle',
        checkoutError: null,
        lastConfirmedOrderId: parsed.orders.lastConfirmedOrderId || null
      };
    }
    return Object.keys(preloaded).length > 0 ? preloaded : undefined;
  } catch (err) {
    console.error('Failed to hydrate persisted Redux state:', err);
    return undefined;
  }
};

/**
 * Custom Redux Middleware: persists cart items, preferences, session auth,
 * and order history to localStorage whenever relevant slices update.
 */
export const persistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (
    hasStorage() &&
    action &&
    typeof action.type === 'string' &&
    (action.type.startsWith('cart/') ||
      action.type.startsWith('auth/') ||
      action.type.startsWith('orders/'))
  ) {
    try {
      const state = storeApi.getState();
      const snapshot = {
        cart: {
          items: state.cart.items,
          couponCode: state.cart.couponCode,
          currency: state.cart.currency
        },
        auth: {
          user: state.auth.user,
          token: state.auth.token,
          isAuthenticated: state.auth.isAuthenticated
        },
        orders: {
          history: state.orders.history,
          lastConfirmedOrderId: state.orders.lastConfirmedOrderId
        }
      };
      localStorage.setItem(PERSIST_STORAGE_KEY, JSON.stringify(snapshot));
    } catch (err) {
      console.error('Failed to persist Redux state:', err);
    }
  }

  return result;
};
