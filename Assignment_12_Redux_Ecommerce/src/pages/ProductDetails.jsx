import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  Loader2,
  AlertOctagon,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { fetchProductById, selectProductById } from '../store/slices/productsSlice';
import { selectRelatedProducts } from '../store/selectors/productSelectors';
import { addToCart } from '../store/slices/cartSlice';
import { selectCartQuantityById, selectCurrency } from '../store/selectors/cartSelectors';
import { formatPrice, formatCategoryTitle } from '../utils/currency';
import { ProductCard } from '../components/ProductCard';

export const ProductDetails = () => {
  const { id } = useParams();
  const numericId = Number(id);
  const dispatch = useDispatch();

  const product = useSelector((state) => selectProductById(state, numericId));
  const detailStatus = useSelector((state) => state.products.detailStatus);
  const detailError = useSelector((state) => state.products.detailError);
  const related = useSelector((state) => selectRelatedProducts(state, product));
  const qtyInCart = useSelector((state) => selectCartQuantityById(state, numericId));
  const currency = useSelector(selectCurrency);

  const [selectedQty, setSelectedQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedQty(1);
    setJustAdded(false);
    if (!product && numericId) {
      dispatch(fetchProductById(numericId));
    }
  }, [dispatch, numericId, product]);

  const handleAdd = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity: selectedQty }));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  if (!product && detailStatus === 'loading') {
    return (
      <div className="loading-banner" role="status">
        <Loader2 size={19} className="spin-icon" color="#a78bfa" />
        <span>Fetching product #{id} details from Fake Store API...</span>
      </div>
    );
  }

  if (!product && detailStatus === 'failed') {
    return (
      <div className="api-error-card" role="alert">
        <div className="api-error-icon">
          <AlertOctagon size={28} />
        </div>
        <h2 className="api-error-title">Could Not Load Product</h2>
        <p className="api-error-message">{detailError}</p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => dispatch(fetchProductById(numericId))}
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
          <Link to="/shop" className="btn btn-secondary">
            <span>Back to Shop</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="loading-banner" role="status">
        <Loader2 size={19} className="spin-icon" color="#a78bfa" />
        <span>Loading product details...</span>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="detail-top-bar">
        <Link to="/shop" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to Catalog</span>
        </Link>

        {qtyInCart > 0 && (
          <Link to="/cart" className="btn btn-secondary btn-sm">
            <ShoppingCart size={14} color="#a78bfa" />
            <span>In Cart ({qtyInCart}) &rarr; View Cart</span>
          </Link>
        )}
      </div>

      {/* Product Showcase Card */}
      <section className="product-detail-card">
        <div className="product-detail-stage">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="product-detail-info">
          <div className="detail-meta-pills">
            <span className="detail-cat-pill">{formatCategoryTitle(product.category)}</span>
            <span className="rating-stars-pill">
              <Star size={14} fill="#fbbf24" color="#fbbf24" />
              <strong>{product.rating?.rate?.toFixed(1) || '4.5'}</strong>
              <span className="rating-count">({product.rating?.count || 0} reviews)</span>
            </span>
          </div>

          <h1 className="detail-product-title">{product.title}</h1>

          <div className="detail-price-row">
            <span className="detail-price-big">{formatPrice(product.price, currency)}</span>
            <span className="detail-tax-note">+ applicable 10% tax at checkout</span>
          </div>

          <p className="detail-description">{product.description}</p>

          {/* Quantity & Add to Cart Controls */}
          <div className="detail-buy-row">
            <div className="qty-stepper large" role="group" aria-label="Select quantity">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="qty-val">{selectedQty}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setSelectedQty((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`btn ${justAdded ? 'btn-emerald' : 'btn-primary'}`}
              style={{ flex: 1 }}
            >
              {justAdded ? <CheckCircle2 size={16} /> : <ShoppingCart size={16} />}
              <span>
                {justAdded
                  ? `Added ${selectedQty} to Cart!`
                  : `Add to Cart — ${formatPrice(product.price * selectedQty, currency)}`}
              </span>
            </button>
          </div>

          {/* Perks */}
          <div className="detail-perks-grid">
            <div className="perk-box">
              <Truck size={16} color="#38bdf8" />
              <span>Free shipping on orders over {formatPrice(100, currency)}</span>
            </div>
            <div className="perk-box">
              <ShieldCheck size={16} color="#34d399" />
              <span>Automatic 5% bulk discount over {formatPrice(200, currency)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="related-section">
          <h2 className="section-heading">More in {formatCategoryTitle(product.category)}</h2>
          <div className="products-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
