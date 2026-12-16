import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  RefreshCw,
  RotateCcw,
  AlertOctagon,
  PackageX,
  Loader2,
  SlidersHorizontal
} from 'lucide-react';
import {
  fetchProducts,
  fetchCategories,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setMinRating,
  setMaxPrice,
  resetProductFilters
} from '../store/slices/productsSlice';
import {
  selectFilteredAndSortedProducts,
  selectProductFilters,
  selectCategories,
  selectCategoryCounts,
  selectProductsStatus,
  selectProductsError
} from '../store/selectors/productSelectors';
import { selectCurrency } from '../store/selectors/cartSelectors';
import { formatCategoryTitle, formatPrice } from '../utils/currency';
import { ProductCard } from '../components/ProductCard';

export const Shop = () => {
  const dispatch = useDispatch();

  const products = useSelector(selectFilteredAndSortedProducts);
  const filters = useSelector(selectProductFilters);
  const categories = useSelector(selectCategories);
  const counts = useSelector(selectCategoryCounts);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);
  const currency = useSelector(selectCurrency);

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.category !== 'all' ||
    filters.sortBy !== 'featured' ||
    filters.minRating > 0 ||
    filters.maxPrice < 1200;

  const handleRetry = () => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  };

  return (
    <div className="page-stack">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Product Catalog</span>
            <span className="header-pill-badge">Fake Store API</span>
          </h1>
          <p>
            Normalized Redux Toolkit product entities with memoized search, sorting, category filtering, and persistent cart.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRetry}
          disabled={status === 'loading'}
          className="btn btn-secondary"
        >
          <RefreshCw size={15} className={status === 'loading' ? 'spin-icon' : ''} />
          <span>Sync API</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="category-strip">
        <button
          type="button"
          className={`cat-pill ${filters.category === 'all' ? 'active' : ''}`}
          onClick={() => dispatch(setSelectedCategory('all'))}
        >
          <span>All Products</span>
          <span className="cat-pill-count">{counts.all || 0}</span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`cat-pill ${filters.category === cat ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedCategory(cat))}
          >
            <span>{formatCategoryTitle(cat)}</span>
            <span className="cat-pill-count">{counts[cat] || 0}</span>
          </button>
        ))}
      </div>

      {/* Search, Sort & Filter Toolbar */}
      <div className="filter-bar">
        <div className="filter-search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search products by name, description, or category..."
            value={filters.search}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            aria-label="Search products"
          />
          {filters.search && (
            <button
              type="button"
              className="search-clear-x"
              onClick={() => dispatch(setSearchQuery(''))}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="select-wrapper">
            <select
              aria-label="Minimum rating filter"
              value={filters.minRating}
              onChange={(e) => dispatch(setMinRating(Number(e.target.value)))}
            >
              <option value={0}>Any Rating</option>
              <option value={3}>3.0★ &amp; up</option>
              <option value={4}>4.0★ &amp; up</option>
              <option value={4.5}>4.5★ &amp; up</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Maximum price filter"
              value={filters.maxPrice}
              onChange={(e) => dispatch(setMaxPrice(Number(e.target.value)))}
            >
              <option value={1200}>Any Price</option>
              <option value={25}>Under {formatPrice(25, currency)}</option>
              <option value={75}>Under {formatPrice(75, currency)}</option>
              <option value={150}>Under {formatPrice(150, currency)}</option>
              <option value={500}>Under {formatPrice(500, currency)}</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Sort products"
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => dispatch(resetProductFilters())}
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count Row */}
      {status === 'succeeded' && (
        <div className="results-meta-row">
          <span className="results-meta-left">
            <SlidersHorizontal size={14} color="#a78bfa" />
            <span>
              Showing <strong>{products.length}</strong> of <strong>{counts.all || 0}</strong>{' '}
              products
              {filters.category !== 'all' && ` in ${formatCategoryTitle(filters.category)}`}
            </span>
          </span>
        </div>
      )}

      {/* Async States: Loading / Error / Empty / Products Grid */}
      {status === 'loading' || status === 'idle' ? (
        <div className="status-loading-wrap" role="status" aria-live="polite">
          <div className="loading-banner">
            <Loader2 size={18} className="spin-icon" color="#a78bfa" />
            <span>Fetching normalized products from Fake Store API...</span>
          </div>
          <div className="products-grid">
            {Array.from({ length: 8 }, (_, idx) => (
              <div key={idx} className="skeleton-card" aria-hidden="true">
                <div className="skeleton-img shimmer" />
                <div className="skeleton-body">
                  <div className="skeleton-line short shimmer" />
                  <div className="skeleton-line title shimmer" />
                  <div className="skeleton-line shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : status === 'failed' ? (
        <div className="api-error-card" role="alert">
          <div className="api-error-icon">
            <AlertOctagon size={30} />
          </div>
          <h2 className="api-error-title">Fake Store API Request Failed</h2>
          <p className="api-error-message">{error}</p>
          <button type="button" onClick={handleRetry} className="btn btn-primary">
            <RefreshCw size={15} />
            <span>Retry API Request</span>
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <PackageX size={30} />
          </div>
          <h3 className="empty-title">No Matching Products Found</h3>
          <p className="empty-desc">
            No items match your active search keyword, category, rating, or price filters.
          </p>
          <button
            type="button"
            onClick={() => dispatch(resetProductFilters())}
            className="btn btn-primary btn-sm"
          >
            <RotateCcw size={14} />
            <span>Clear All Filters</span>
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
