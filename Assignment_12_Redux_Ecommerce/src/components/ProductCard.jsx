import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart, Star, Plus, Minus, Eye } from 'lucide-react';
import {
  addToCart,
  incrementQuantity,
  decrementQuantity
} from '../store/slices/cartSlice';
import { selectCartQuantityById, selectCurrency } from '../store/selectors/cartSelectors';
import { formatPrice, formatCategoryTitle } from '../utils/currency';

export const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const qtyInCart = useSelector((state) => selectCartQuantityById(state, product.id));
  const currency = useSelector(selectCurrency);

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-stage">
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="product-cat-badge">{formatCategoryTitle(product.category)}</span>
      </Link>

      <div className="product-card-body">
        <div className="product-rating-row">
          <span className="rating-stars-pill">
            <Star size={12} fill="#fbbf24" color="#fbbf24" />
            <strong>{product.rating?.rate?.toFixed(1) || '4.5'}</strong>
            <span className="rating-count">({product.rating?.count || 0})</span>
          </span>
          <span className="product-price-tag">{formatPrice(product.price, currency)}</span>
        </div>

        <Link to={`/products/${product.id}`} className="product-title-link">
          <h3 className="product-title" title={product.title}>
            {product.title}
          </h3>
        </Link>

        <p className="product-desc">{product.description}</p>

        <div className="product-card-footer">
          <Link to={`/products/${product.id}`} className="btn btn-secondary btn-sm">
            <Eye size={14} />
            <span>Details</span>
          </Link>

          {qtyInCart > 0 ? (
            <div className="qty-stepper" role="group" aria-label={`Quantity for ${product.title}`}>
              <button
                type="button"
                className="qty-btn"
                onClick={() => dispatch(decrementQuantity(product.id))}
                aria-label="Decrease quantity"
              >
                <Minus size={13} />
              </button>
              <span className="qty-val">{qtyInCart}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => dispatch(incrementQuantity(product.id))}
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => dispatch(addToCart({ product, quantity: 1 }))}
              style={{ flex: 1 }}
            >
              <ShoppingCart size={14} />
              <span>Add to Cart</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
