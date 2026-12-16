import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag,
  ShoppingCart,
  Package,
  ShieldCheck,
  Tag,
  Layers
} from 'lucide-react';
import {
  selectCategories,
  selectCategoryCounts,
  selectProductFilters
} from '../store/selectors/productSelectors';
import { setSelectedCategory } from '../store/slices/productsSlice';
import { selectCartItemCount, selectCartTotals, selectCurrency } from '../store/selectors/cartSelectors';
import { selectAuth } from '../store/slices/authSlice';
import { selectOrderHistory } from '../store/slices/ordersSlice';
import { formatCategoryTitle, formatPrice } from '../utils/currency';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile = () => {} }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const categories = useSelector(selectCategories);
  const counts = useSelector(selectCategoryCounts);
  const filters = useSelector(selectProductFilters);
  const cartCount = useSelector(selectCartItemCount);
  const cartTotals = useSelector(selectCartTotals);
  const currency = useSelector(selectCurrency);
  const { isAuthenticated, user } = useSelector(selectAuth);
  const ordersCount = useSelector(selectOrderHistory).length;

  const handleSelectCategory = (cat) => {
    dispatch(setSelectedCategory(cat));
    if (location.pathname !== '/shop') {
      navigate('/shop');
    }
    onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && (
        <div className="sidebar-mobile-backdrop" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Main Navigation */}
        <div>
          <div className="sidebar-heading">Storefront</div>
          <div className="sidebar-menu">
            <NavLink
              to="/shop"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <ShoppingBag size={16} />
                <span>Product Catalog</span>
              </div>
              <span className="sidebar-count">{counts.all || 0}</span>
            </NavLink>

            <NavLink
              to="/cart"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <ShoppingCart size={16} />
                <span>Shopping Cart</span>
              </div>
              <span className="sidebar-count">{cartCount}</span>
            </NavLink>

            <NavLink
              to="/orders"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <Package size={16} />
                <span>Order History</span>
              </div>
              <span className="sidebar-count">{ordersCount}</span>
            </NavLink>
          </div>
        </div>

        {/* Categories (Normalized from Fake Store API) */}
        <div>
          <div className="sidebar-heading">Categories</div>
          <div className="sidebar-menu">
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              className={`sidebar-link sidebar-btn-link ${
                filters.category === 'all' && location.pathname === '/shop' ? 'active' : ''
              }`}
            >
              <div className="sidebar-link-left">
                <Layers size={15} color="#a78bfa" />
                <span>All Products</span>
              </div>
              <span className="sidebar-count">{counts.all || 0}</span>
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={`sidebar-link sidebar-btn-link ${
                  filters.category === cat && location.pathname === '/shop' ? 'active' : ''
                }`}
              >
                <div className="sidebar-link-left">
                  <Tag size={14} color="#38bdf8" />
                  <span>{formatCategoryTitle(cat)}</span>
                </div>
                <span className="sidebar-count">{counts[cat] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Cart Summary Mini Widget */}
        <div className="sidebar-cart-card">
          <div className="sidebar-cart-top">
            <span>Cart Subtotal</span>
            <strong>{formatPrice(cartTotals.subtotal, currency)}</strong>
          </div>
          <div className="sidebar-cart-sub">
            {cartTotals.amountToFreeShipping > 0 && cartTotals.subtotal > 0 ? (
              <span>
                Add {formatPrice(cartTotals.amountToFreeShipping, currency)} for Free Shipping
              </span>
            ) : cartTotals.subtotal > 0 ? (
              <span style={{ color: '#34d399' }}>Qualifies for Free Shipping!</span>
            ) : (
              <span>Persisted via Redux Middleware</span>
            )}
          </div>
          <div className="promo-hint-row">
            <code>SAVE10</code> &bull; <code>MEGA20</code> &bull; <code>FREESHIP</code>
          </div>
        </div>

        {/* Session Card */}
        <div className="sidebar-session-card">
          <div className="sidebar-session-top">
            <ShieldCheck size={15} color={isAuthenticated ? '#34d399' : '#94a3b8'} />
            <span>{isAuthenticated ? user?.role || 'Signed In' : 'Guest Session'}</span>
          </div>
          <div className="sidebar-session-sub">
            {isAuthenticated
              ? `Signed in as ${user?.email}`
              : 'Sign in to access protected Checkout & Order History.'}
          </div>
        </div>
      </aside>
    </>
  );
};
