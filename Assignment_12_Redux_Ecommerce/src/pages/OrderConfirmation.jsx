import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, Package, ShoppingBag, MapPin, CreditCard } from 'lucide-react';
import { selectOrderById } from '../store/slices/ordersSlice';
import { selectCurrency } from '../store/selectors/cartSelectors';
import { formatPrice } from '../utils/currency';

export const OrderConfirmation = () => {
  const { orderId } = useParams();
  const order = useSelector((state) => selectOrderById(state, orderId));
  const currency = useSelector(selectCurrency);

  if (!order) {
    return (
      <div className="empty-state" style={{ marginTop: '2rem' }}>
        <h2 className="empty-title">Order Not Found</h2>
        <p className="empty-desc">We could not find order #{orderId} in your order history.</p>
        <Link to="/orders" className="btn btn-primary btn-sm">
          <span>View Order History</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <div className="confirmation-badge">
          <CheckCircle2 size={36} color="#34d399" />
        </div>

        <h1 className="confirmation-title">Order Confirmed!</h1>
        <p className="confirmation-subtitle">
          Thank you, <strong>{order.shipping.fullName}</strong>. Your order{' '}
          <code className="order-id-chip">{order.id}</code> has been placed and saved to your Redux order history.
        </p>

        <div className="confirmation-meta-grid">
          <div className="conf-meta-box">
            <span className="conf-meta-label">
              <MapPin size={13} /> Shipping Destination
            </span>
            <strong>{order.shipping.address}</strong>
            <span className="conf-meta-sub">
              {order.shipping.city}, {order.shipping.postalCode}, {order.shipping.country}
            </span>
          </div>

          <div className="conf-meta-box">
            <span className="conf-meta-label">
              <CreditCard size={13} /> Payment &amp; Status
            </span>
            <strong>{order.paymentMethod}</strong>
            <span className="conf-meta-sub" style={{ color: '#34d399' }}>
              Status: {order.status} &bull; {new Date(order.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Receipt Items */}
        <div className="checkout-items-mini" style={{ textAlign: 'left' }}>
          {order.items.map((item) => (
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

        <div className="summary-lines" style={{ textAlign: 'left' }}>
          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{formatPrice(order.pricing.subtotal, currency)}</strong>
          </div>
          {order.pricing.discountAmount > 0 && (
            <div className="summary-line discount">
              <span>Discounts Applied</span>
              <strong>-{formatPrice(order.pricing.discountAmount, currency)}</strong>
            </div>
          )}
          <div className="summary-line">
            <span>Tax (10%)</span>
            <strong>{formatPrice(order.pricing.taxAmount, currency)}</strong>
          </div>
          <div className="summary-line">
            <span>Shipping</span>
            <strong>
              {order.pricing.shipping === 0
                ? 'FREE'
                : formatPrice(order.pricing.shipping, currency)}
            </strong>
          </div>
          <div className="summary-line final">
            <span>Total Paid</span>
            <strong>{formatPrice(order.pricing.finalPrice, currency)}</strong>
          </div>
        </div>

        <div className="confirmation-actions">
          <Link to="/orders" className="btn btn-secondary">
            <Package size={15} />
            <span>View Order History</span>
          </Link>
          <Link to="/shop" className="btn btn-primary">
            <ShoppingBag size={15} />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
