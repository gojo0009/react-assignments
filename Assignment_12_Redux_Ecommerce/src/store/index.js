import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import cartReducer from './slices/cartSlice';
import authReducer from './slices/authSlice';
import ordersReducer from './slices/ordersSlice';
import { actionLoggerMiddleware } from './middleware/actionLoggerMiddleware';
import { persistenceMiddleware, loadPersistedState } from './middleware/persistenceMiddleware';

/**
 * Store factory enabling clean isolated Redux store instances inside unit & async tests.
 */
export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(actionLoggerMiddleware, persistenceMiddleware)
  });

export const store = createAppStore(loadPersistedState());
