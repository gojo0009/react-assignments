import { createSelector } from '@reduxjs/toolkit';
import { COUPON_CATALOG } from '../slices/cartSlice';

export const TAX_RATE = 0.1; // 10% sales tax
export const STANDARD_SHIPPING = 9.99;
export const FREE_SHIPPING_THRESHOLD = 100;
export const BULK_DISCOUNT_THRESHOLD = 200;
export const BULK_DISCOUNT_RATE = 0.05; // Automatic 5% loyalty discount on $200+ orders

export const selectCartItems = (state) => state.cart.items;
export const selectAppliedCouponCode = (state) => state.cart.couponCode;
export const selectCouponError = (state) => state.cart.couponError;
export const selectCurrency = (state) => state.cart.currency;

export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartQuantityById = createSelector(
  [selectCartItems, (_, productId) => productId],
  (items, productId) => items.find((item) => item.id === productId)?.quantity || 0
);

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

/**
 * Memoized selector calculating subtotal, automatic & promo discounts,
 * shipping, tax (10%), and final checkout price.
 */
export const selectCartTotals = createSelector(
  [selectCartItems, selectAppliedCouponCode],
  (items, couponCode) => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0));

    if (items.length === 0 || subtotal <= 0) {
      return {
        itemCount: 0,
        subtotal: 0,
        bulkDiscount: 0,
        couponDiscount: 0,
        discountAmount: 0,
        taxableAmount: 0,
        taxRate: TAX_RATE,
        taxAmount: 0,
        shipping: 0,
        finalPrice: 0,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        amountToFreeShipping: FREE_SHIPPING_THRESHOLD,
        totalSavings: 0,
        appliedCoupon: null
      };
    }

    // Automatic 5% discount on orders $200+
    const bulkDiscount =
      subtotal >= BULK_DISCOUNT_THRESHOLD ? round2(subtotal * BULK_DISCOUNT_RATE) : 0;

    // Promo coupon discount
    const coupon = couponCode ? COUPON_CATALOG[couponCode] || null : null;
    let couponDiscount = 0;
    let freeShippingByCoupon = false;

    if (coupon && subtotal >= coupon.minSubtotal) {
      if (coupon.type === 'percent') {
        couponDiscount = round2(subtotal * (coupon.value / 100));
      } else if (coupon.type === 'shipping') {
        freeShippingByCoupon = true;
      }
    }

    const discountAmount = round2(Math.min(subtotal, bulkDiscount + couponDiscount));
    const taxableAmount = round2(Math.max(0, subtotal - discountAmount));
    const taxAmount = round2(taxableAmount * TAX_RATE);

    const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || freeShippingByCoupon;
    const shipping = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING;
    const finalPrice = round2(taxableAmount + taxAmount + shipping);
    const totalSavings = round2(discountAmount + (qualifiesFreeShipping ? STANDARD_SHIPPING : 0));

    return {
      itemCount,
      subtotal,
      bulkDiscount,
      couponDiscount,
      discountAmount,
      taxableAmount,
      taxRate: TAX_RATE,
      taxAmount,
      shipping,
      finalPrice,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping: round2(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)),
      totalSavings,
      appliedCoupon: coupon
    };
  }
);
