import { describe, it, expect, vi, afterEach } from 'vitest';
import { createAppStore } from '../index';
import {
  fetchProducts,
  fetchProductById,
  selectAllProducts,
  selectProductById,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setMinRating,
  resetProductFilters
} from '../slices/productsSlice';
import {
  selectFilteredAndSortedProducts,
  selectCategoryCounts
} from '../selectors/productSelectors';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Wireless Headphones',
    price: 120,
    description: 'Studio ANC audio',
    category: 'electronics',
    image: 'https://example.com/1.png',
    rating: { rate: 4.8, count: 240 }
  },
  {
    id: 2,
    title: 'Silver Pendant Necklace',
    price: 45,
    description: 'Handcrafted silver pendant',
    category: 'jewelery',
    image: 'https://example.com/2.png',
    rating: { rate: 3.9, count: 80 }
  },
  {
    id: 3,
    title: 'Cotton Slim Shirt',
    price: 30,
    description: 'Breathable casual cotton',
    category: "men's clothing",
    image: 'https://example.com/3.png',
    rating: { rate: 4.3, count: 150 }
  }
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('productsSlice (createEntityAdapter + async thunks + memoized selectors)', () => {
  it('normalizes fetched products into entities and handles fulfilled state', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify(MOCK_PRODUCTS)
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    const state = store.getState();
    expect(state.products.status).toBe('succeeded');
    expect(state.products.ids).toEqual([1, 2, 3]);
    expect(selectProductById(state, 2)?.title).toBe('Silver Pendant Necklace');
    expect(selectAllProducts(state)).toHaveLength(3);
  });

  it('handles rejected fetchProducts thunk cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable'
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toMatch(/503/);
  });

  it('upserts single product via fetchProductById', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify(MOCK_PRODUCTS[0])
    });

    const store = createAppStore();
    await store.dispatch(fetchProductById(1));

    expect(store.getState().products.detailStatus).toBe('succeeded');
    expect(selectProductById(store.getState(), 1)?.title).toBe('Wireless Headphones');
  });

  it('filters and sorts products accurately via memoized selectFilteredAndSortedProducts', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify(MOCK_PRODUCTS)
    });

    const store = createAppStore();
    await store.dispatch(fetchProducts());

    // Category filter
    store.dispatch(setSelectedCategory('electronics'));
    expect(selectFilteredAndSortedProducts(store.getState())).toHaveLength(1);

    // Search + Sort
    store.dispatch(resetProductFilters());
    store.dispatch(setSortBy('price-asc'));
    const sorted = selectFilteredAndSortedProducts(store.getState());
    expect(sorted.map((p) => p.price)).toEqual([30, 45, 120]);

    // Min rating filter
    store.dispatch(setMinRating(4.2));
    expect(selectFilteredAndSortedProducts(store.getState()).map((p) => p.id)).toEqual([3, 1]);

    // Keyword search
    store.dispatch(resetProductFilters());
    store.dispatch(setSearchQuery('silver'));
    expect(selectFilteredAndSortedProducts(store.getState())).toHaveLength(1);

    // Category counts
    const counts = selectCategoryCounts(store.getState());
    expect(counts.all).toBe(3);
    expect(counts.electronics).toBe(1);
  });
});
