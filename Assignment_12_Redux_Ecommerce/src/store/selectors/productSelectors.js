import { createSelector } from '@reduxjs/toolkit';
import { selectAllProducts } from '../slices/productsSlice';

export const selectProductFilters = (state) => state.products.filters;
export const selectCategories = (state) => state.products.categories;
export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;

/**
 * Memoized selector filtering and sorting normalized product entities.
 */
export const selectFilteredAndSortedProducts = createSelector(
  [selectAllProducts, selectProductFilters],
  (products, filters) => {
    const query = (filters.search || '').trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) {
        return false;
      }
      if (Number(product.price) > filters.maxPrice) {
        return false;
      }
      const ratingRate = product.rating?.rate || 0;
      if (ratingRate < filters.minRating) {
        return false;
      }
      if (query) {
        const hay = `${product.title} ${product.description || ''} ${product.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating-desc':
          return (b.rating?.rate || 0) - (a.rating?.rate || 0);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'featured':
        default:
          return a.id - b.id;
      }
    });
  }
);

/**
 * Memoized category count summary for sidebar & filter pills.
 */
export const selectCategoryCounts = createSelector([selectAllProducts], (products) => {
  const counts = { all: products.length };
  products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  return counts;
});

/**
 * Memoized selector returning related products in the same category.
 */
export const selectRelatedProducts = createSelector(
  [selectAllProducts, (_, currentProduct) => currentProduct],
  (products, currentProduct) => {
    if (!currentProduct) return [];
    return products
      .filter((p) => p.category === currentProduct.category && p.id !== currentProduct.id)
      .slice(0, 4);
  }
);
