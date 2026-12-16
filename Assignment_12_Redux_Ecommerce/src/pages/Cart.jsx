import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  Lock,
  ShoppingBag,
  Sparkles,
  X
} from 'lucide-react';
import {
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  COUPON_CATALOG
} from '../store/slices/cartSlice';
import {
  selectCartItems,
  selectCartTotals,
  selectCouponError,
  selectCurrency
} from '../store/selectors/cartSelectors';
import { selectIsAuthenticated } from '../store/slices/authSlice';
import { formatPrice, formatCategoryTitle } from '../utils/currency';

export const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const couponError = useSelector(selectCouponError);
  const currency = useSelector(selectCurrency);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    dispatch(applyCoupon(couponInput));
    setCouponInput('');
  };

  if (items.length === 0) {
    return (
      <div className="empty-state" style={{ marginTop: '2rem', padding: '4.5rem 2rem' }}>
        <div className="empty-icon">
          <ShoppingCart size={32} />
        </div>
        <h2 className="empty-title">Your Shopping Cart is Empty</h2>
        <p className="empty-desc">
          Add products from the Fake Store catalog. Your cart items, quantities, and promo preferences persist automatically across browser refreshes via Redux middleware.
        </p>
        <Link to="/shop" className="btn btn-primary">
          <ShoppingBag size={16} />
          <span>Browse Products</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Shopping Cart</span>
            <span className="header-pill-badge">{totals.itemCount} items</span>
          </h1>
          <p>
            Memoized Redux selectors compute subtotal, loyalty &amp; coupon discounts, 10% tax, shipping, and final total in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="btn btn-danger btn-sm"
        >
          <Trash2 size={14} />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="cart-layout-grid">
        {/* Left: Cart Items */}
        <div className="cart-items-col">
          {/* Free Shipping Progress Banner */}
          <div className="shipping-progress-card">
            <div className="shipping-progress-text">
              {totals.amountToFreeShipping > 0 ? (
                <span>
                  Add <strong>{formatPrice(totals.amountToFreeShipping, currency)}</strong> more to unlock{' '}
                  <strong>Free Express Shipping</strong>!
                </span>
              ) : (
                <span style={{ color: '#34d399', fontWeight: 700 }}>
                  Your order qualifies for Free Express Shipping!
                </span>
              )}
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, (totals.subtotal / totals.freeShippingThreshold) * 100)}%`
                }}
              />
            </div>
          </div>

          {items.map((item) => (
            <div key={item.id} className="cart-item-row">
              <Link to={`/products/${item.id}`} className="cart-item-thumb">
                <img src={item.image} alt={item.title} />
              </Link>

              <div className="cart-item-info">
                <span className="cart-item-cat">{formatCategoryTitle(item.category)}</span>
                <Link to={`/products/${item.id}`} className="cart-item-title">
                  {item.title}
                </Link>
                <div className="cart-item-unit">
                  Unit price: <strong>{formatPrice(item.price, currency)}</strong>
                </div>
              </div>

              <div className="cart-item-controls">
                <div className="qty-stepper" role="group" aria-label={`Quantity for ${item.title}`}>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => dispatch(decrementQuantity(item.id))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="qty-val">{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => dispatch(incrementQuantity(item.id))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={13} />
                  </button>
                </div>

                <div className="cart-item-line-total">
                  {formatPrice(item.price * item.quantity, currency)}
                </div>

                <button
                  type="button"
                  className="icon-action-btn danger"
                  onClick={() => dispatch(removeFromCart(item.id))}
                  title="Remove item"
                  aria-label={`Remove ${item.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Order Summary & Promo Coupons */}
        <aside className="order-summary-card">
          <h2 className="summary-title">Order Summary</h2>

          {/* Promo Code Form */}
          <div className="coupon-box">
            <div className="coupon-label">
              <Tag size={14} color="#a78bfa" />
              <span>Promo Coupon Code</span>
            </div>

            {totals.appliedCoupon ? (
              <div className="applied-coupon-pill">
                <span>
                  <strong>{totals.appliedCoupon.code}</strong> — {totals.appliedCoupon.description}
                </span>
                <button
                  type="button"
                  onClick={() => dispatch(removeCoupon())}
                  className="coupon-remove-btn"
                  aria-label="Remove coupon"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="coupon-form">
                <input
                  type="text"
                  placeholder="Enter code (e.g. SAVE10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="form-control"
                />
                <button type="submit" className="btn btn-secondary btn-sm">
                  Apply
                </button>
              </form>
            )}

            {couponError && <span className="form-error">{couponError}</span>}

            <div className="coupon-quick-pills">
              {Object.values(COUPON_CATALOG).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className="coupon-chip"
                  onClick={() => dispatch(applyCoupon(c.code))}
                >
                  <Sparkles size={11} />
                  <span>{c.code}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal ({totals.itemCount} items)</span>
              <strong>{formatPrice(totals.subtotal, currency)}</strong>
            </div>

            {totals.bulkDiscount > 0 && (
              <div className="summary-line discount">
                <span>Loyalty Bulk Discount (5%)</span>
                <strong>-{formatPrice(totals.bulkDiscount, currency)}</strong>
              </div>
            )}

            {totals.couponDiscount > 0 && (
              <div className="summary-line discount">
                <span>Promo ({totals.appliedCoupon?.code})</span>
                <strong>-{formatPrice(totals.couponDiscount, currency)}</strong>
              </div>
            )}

            <div className="summary-line">
              <span>Estimated Tax ({Math.round(totals.taxRate * 100)}%)</span>
              <strong>{formatPrice(totals.taxAmount, currency)}</strong>
            </div>

            <div className="summary-line">
              <span>Shipping</span>
              <strong style={{ color: totals.shipping === 0 ? '#34d399' : undefined }}>
                {totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping, currency)}
              </strong>
            </div>

            <div className="summary-line final">
              <span>Final Price</span>
              <strong>{formatPrice(totals.finalPrice, currency)}</strong>
            </div>

            {totals.totalSavings > 0 && (
              <div className="savings-callout">
                You save <strong>{formatPrice(totals.totalSavings, currency)}</strong> on this order!
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            {!isAuthenticated && <Lock size={15} />}
            <span>{isAuthenticated ? 'Proceed to Checkout' : 'Sign In & Checkout'}</span>
            <ArrowRight size={16} />
          </button>

          {!isAuthenticated && (
            <p className="checkout-guard-note">
              Checkout is a protected route. You will be prompted to sign in and returned automatically.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};
