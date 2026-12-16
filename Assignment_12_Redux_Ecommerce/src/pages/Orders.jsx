import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Package, ShoppingBag, CheckCircle2, Calendar, CreditCard } from 'lucide-react';
import { selectOrderHistory } from '../store/slices/ordersSlice';
import { selectCurrency } from '../store/selectors/cartSelectors';
import { formatPrice } from '../utils/currency';

export const Orders = () => {
  const orders = useSelector(selectOrderHistory);
  const currency = useSelector(selectCurrency);

  const lifetimeSpend = orders.reduce((s, o) => s + (o.pricing?.finalPrice || 0), 0);
  const totalItemsOrdered = orders.reduce(
    (s, o) => s + o.items.reduce((acc, i) => acc + i.quantity, 0),
    0
  );

  return (
    <div className="page-stack">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Order History</span>
            <span className="header-pill-badge">{orders.length} Orders</span>
          </h1>
          <p>Protected order ledger persisted across sessions via custom Redux persistence middleware.</p>
        </div>

        <Link to="/shop" className="btn btn-primary btn-sm">
          <ShoppingBag size={15} />
          <span>Shop More</span>
        </Link>
      </div>

      {orders.length > 0 && (
        <div className="order-stats-strip">
          <div className="order-stat-tile">
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>
          <div className="order-stat-tile">
            <span>Items Purchased</span>
            <strong>{totalItemsOrdered}</strong>
          </div>
          <div className="order-stat-tile">
            <span>Total Spend</span>
            <strong style={{ color: '#34d399' }}>{formatPrice(lifetimeSpend, currency)}</strong>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="empty-state" style={{ padding: '4rem 2rem' }}>
          <div className="empty-icon">
            <Package size={30} />
          </div>
          <h3 className="empty-title">No Orders Placed Yet</h3>
          <p className="empty-desc">
            Add products to your cart and complete the checkout workflow to record your first order.
          </p>
          <Link to="/shop" className="btn btn-primary btn-sm">
            <ShoppingBag size={14} />
            <span>Start Shopping</span>
          </Link>
        </div>
      ) : (
        <div className="orders-history-list">
          {orders.map((order) => (
            <article key={order.id} className="order-history-card">
              <div className="order-card-header">
                <div className="order-card-id-group">
                  <code className="order-id-chip">{order.id}</code>
                  <span className="order-status-pill">
                    <CheckCircle2 size={13} />
                    <span>{order.status}</span>
                  </span>
                </div>

                <div className="order-card-meta">
                  <span>
                    <Calendar size={13} /> {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    <CreditCard size={13} /> {order.paymentMethod}
                  </span>
                  <strong className="order-card-total">
                    {formatPrice(order.pricing.finalPrice, currency)}
                  </strong>
                </div>
              </div>

              <div className="order-card-items">
                {order.items.map((item) => (
                  <div key={item.id} className="checkout-mini-row">
                    <div className="checkout-mini-thumb">
                      <img src={item.image} alt={item.title} />
                    </div>
                    <div className="checkout-mini-info">
                      <Link to={`/products/${item.id}`} className="checkout-mini-title">
                        {item.title}
                      </Link>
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

              <div className="order-card-footer">
                <span className="order-ship-summary">
                  Ship to: {order.shipping.fullName} — {order.shipping.city}, {order.shipping.country}
                </span>
                <Link
                  to={`/order-confirmation/${order.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  <span>View Receipt</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
