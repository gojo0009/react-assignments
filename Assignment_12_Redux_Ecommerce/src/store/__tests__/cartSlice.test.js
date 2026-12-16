import { describe, it, expect } from 'vitest';
import { createAppStore } from '../index';
import {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  updateQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  setCurrencyPreference
} from '../slices/cartSlice';
import { selectCartTotals, selectCartItemCount } from '../selectors/cartSelectors';
import { placeOrderAsync } from '../slices/ordersSlice';

const SAMPLE_LAPTOP = {
  id: 1,
  title: 'Mechanical Keyboard',
  price: 80,
  category: 'electronics',
  image: 'https://example.com/kb.jpg'
};

const SAMPLE_JACKET = {
  id: 2,
  title: 'Winter Jacket',
  price: 150,
  category: "men's clothing",
  image: 'https://example.com/jacket.jpg'
};

describe('cartSlice reducers & memoized cartSelectors', () => {
  it('adds items, updates quantities, and removes items cleanly', () => {
    const store = createAppStore();

    store.dispatch(addToCart({ product: SAMPLE_LAPTOP, quantity: 1 }));
    store.dispatch(incrementQuantity(1));
    expect(selectCartItemCount(store.getState())).toBe(2);

    store.dispatch(decrementQuantity(1));
    expect(selectCartItemCount(store.getState())).toBe(1);

    store.dispatch(updateQuantity({ id: 1, quantity: 3 }));
    expect(selectCartItemCount(store.getState())).toBe(3);

    store.dispatch(removeFromCart(1));
    expect(selectCartItemCount(store.getState())).toBe(0);
  });

  it('calculates subtotal, discounts, tax (10%), shipping, and final price via memoized selector', () => {
    const store = createAppStore();

    // Below $100 free shipping threshold -> shipping $9.99, no bulk discount
    store.dispatch(addToCart({ product: SAMPLE_LAPTOP, quantity: 1 })); // $80
    let totals = selectCartTotals(store.getState());
    expect(totals.subtotal).toBe(80);
    expect(totals.discountAmount).toBe(0);
    expect(totals.taxAmount).toBe(8);
    expect(totals.shipping).toBe(9.99);
    expect(totals.finalPrice).toBe(97.99);

    // Apply SAVE10 (10% off) -> $8 discount, taxable $72, tax $7.20, shipping $9.99 -> $89.19
    store.dispatch(applyCoupon('SAVE10'));
    totals = selectCartTotals(store.getState());
    expect(totals.couponDiscount).toBe(8);
    expect(totals.taxAmount).toBe(7.2);
    expect(totals.finalPrice).toBe(89.19);

    // Add $150 jacket -> subtotal $230 -> unlocks 5% bulk ($11.50) + SAVE10 ($23) + free shipping ($0)
    store.dispatch(addToCart({ product: SAMPLE_JACKET, quantity: 1 }));
    totals = selectCartTotals(store.getState());
    expect(totals.subtotal).toBe(230);
    expect(totals.bulkDiscount).toBe(11.5);
    expect(totals.couponDiscount).toBe(23);
    expect(totals.discountAmount).toBe(34.5);
    expect(totals.shipping).toBe(0);
    expect(totals.taxAmount).toBe(19.55); // 10% of $195.50
    expect(totals.finalPrice).toBe(215.05);

    // Remove coupon
    store.dispatch(removeCoupon());
    expect(selectCartTotals(store.getState()).couponDiscount).toBe(0);
  });

  it('validates invalid coupons and minimum subtotal constraints', () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_LAPTOP, quantity: 1 })); // $80

    store.dispatch(applyCoupon('INVALID99'));
    expect(store.getState().cart.couponCode).toBeNull();
    expect(store.getState().cart.couponError).toMatch(/invalid/i);

    store.dispatch(applyCoupon('MEGA20')); // requires $100
    expect(store.getState().cart.couponCode).toBeNull();
    expect(store.getState().cart.couponError).toMatch(/\$100/);

    store.dispatch(setCurrencyPreference('INR'));
    expect(store.getState().cart.currency).toBe('INR');
  });

  it('clears the cart automatically when placeOrderAsync fulfills (extraReducers)', async () => {
    const store = createAppStore();
    store.dispatch(addToCart({ product: SAMPLE_LAPTOP, quantity: 2 }));
    const pricing = selectCartTotals(store.getState());

    const result = await store.dispatch(
      placeOrderAsync({
        items: store.getState().cart.items,
        pricing,
        shipping: { fullName: 'Test User', email: 't@e.com', address: '123 Main', city: 'Kolkata' },
        paymentMethod: 'UPI',
        delayMs: 5
      })
    );

    expect(placeOrderAsync.fulfilled.match(result)).toBe(true);
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().orders.history).toHaveLength(1);
  });
});
