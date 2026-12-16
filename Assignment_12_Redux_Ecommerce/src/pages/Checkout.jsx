import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  ShoppingBag
} from 'lucide-react';
import {
  selectCartItems,
  selectCartTotals,
  selectCurrency
} from '../store/selectors/cartSelectors';
import { selectAuth } from '../store/slices/authSlice';
import { placeOrderAsync, resetCheckoutState } from '../store/slices/ordersSlice';
import { formatPrice } from '../utils/currency';

export const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const currency = useSelector(selectCurrency);
  const { user } = useSelector(selectAuth);
  const checkoutStatus = useSelector((state) => state.orders.checkoutStatus);
  const checkoutError = useSelector((state) => state.orders.checkoutError);

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('42 Park Street, Sector V');
  const [city, setCity] = useState('Kolkata');
  const [postalCode, setPostalCode] = useState('700091');
  const [country, setCountry] = useState('India');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [simulateFailure, setSimulateFailure] = useState(false);

  useEffect(() => {
    dispatch(resetCheckoutState());
  }, [dispatch]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const action = await dispatch(
      placeOrderAsync({
        items,
        pricing: totals,
        shipping: { fullName, email, address, city, postalCode, country },
        paymentMethod,
        user,
        simulateFailure
      })
    );

    if (placeOrderAsync.fulfilled.match(action)) {
      navigate(`/order-confirmation/${action.payload.id}`, { replace: true });
    }
  };

  if (items.length === 0 && checkoutStatus !== 'loading') {
    return (
      <div className="empty-state" style={{ marginTop: '2rem', padding: '4rem 2rem' }}>
        <div className="empty-icon">
          <ShoppingBag size={30} />
        </div>
        <h2 className="empty-title">No Items Ready for Checkout</h2>
        <p className="empty-desc">Add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="btn btn-primary">
          <span>Return to Shop</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Secure Checkout</span>
            <span className="header-pill-badge">Protected Route</span>
          </h1>
          <p>
            Completing your order dispatches <code>placeOrderAsync</code>, saves to Order History, and clears the cart via cross-slice <code>extraReducers</code>.
          </p>
        </div>

        <Link to="/cart" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Cart</span>
        </Link>
      </div>

      {checkoutError && (
        <div className="auth-error-banner" role="alert">
          <AlertTriangle size={17} />
          <span>{checkoutError}</span>
        </div>
      )}

      <div className="cart-layout-grid">
        {/* Left: Shipping & Payment Form */}
        <form onSubmit={handlePlaceOrder} className="checkout-form-card">
          <h2 className="summary-title">1. Shipping Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="ship-name" className="form-label">Full Name *</label>
              <input
                id="ship-name"
                type="text"
                required
                className="form-control"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="ship-email" className="form-label">Email *</label>
              <input
                id="ship-email"
                type="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group col-span-2">
              <label htmlFor="ship-address" className="form-label">Street Address *</label>
              <input
                id="ship-address"
                type="text"
                required
                className="form-control"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="ship-city" className="form-label">City *</label>
              <input
                id="ship-city"
                type="text"
                required
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="ship-zip" className="form-label">Postal Code *</label>
              <input
                id="ship-zip"
                type="text"
                required
                className="form-control"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>

            <div className="form-group col-span-2">
              <label htmlFor="ship-country" className="form-label">Country</label>
              <input
                id="ship-country"
                type="text"
                className="form-control"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </div>

          <h2 className="summary-title" style={{ marginTop: '1.5rem' }}>
            2. Payment Method
          </h2>
          <div className="payment-methods-grid">
            {['Credit Card', 'UPI', 'Net Banking', 'Cash on Delivery'].map((method) => (
              <button
                key={method}
                type="button"
                className={`payment-option-btn ${paymentMethod === method ? 'active' : ''}`}
                onClick={() => setPaymentMethod(method)}
              >
                <CreditCard size={15} />
                <span>{method}</span>
              </button>
            ))}
          </div>

          {/* Optional Async Error Test Toggle */}
          <label className="simulate-error-row">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
            />
            <span>Simulate async checkout failure (demonstrates Redux rejected state &amp; retry)</span>
          </label>

          <button
            type="submit"
            disabled={checkoutStatus === 'loading'}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1.25rem' }}
          >
            {checkoutStatus === 'loading' ? (
              <>
                <Loader2 size={16} className="spin-icon" />
                <span>Processing Order via Redux Thunk...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>Place Order — {formatPrice(totals.finalPrice, currency)}</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Order Breakdown */}
        <aside className="order-summary-card">
          <h2 className="summary-title">Order Items ({totals.itemCount})</h2>

          <div className="checkout-items-mini">
            {items.map((item) => (
              <div key={item.id} className="checkout-mini-row">
                <div className="checkout-mini-thumb">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="checkout-mini-info">
                  <span className="checkout-mini-title">{item.title}</span>
                  <span className="checkout-mini-qty">
                    Qty {item.quantity} &times; {formatPrice(item.price, currency)}
                  </span>
                </div>
                <strong className="checkout-mini-price">
                  {formatPrice(item.price * item.quantity, currency)}
                </strong>
              </div>
            ))}
          </div>

          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal</span>
              <strong>{formatPrice(totals.subtotal, currency)}</strong>
            </div>
            {totals.discountAmount > 0 && (
              <div className="summary-line discount">
                <span>Discounts</span>
                <strong>-{formatPrice(totals.discountAmount, currency)}</strong>
              </div>
            )}
            <div className="summary-line">
              <span>Tax (10%)</span>
              <strong>{formatPrice(totals.taxAmount, currency)}</strong>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <strong style={{ color: totals.shipping === 0 ? '#34d399' : undefined }}>
                {totals.shipping === 0 ? 'FREE' : formatPrice(totals.shipping, currency)}
              </strong>
            </div>
            <div className="summary-line final">
              <span>Total Due</span>
              <strong>{formatPrice(totals.finalPrice, currency)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
