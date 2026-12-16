export const FAKESTORE_BASE_URL = 'https://fakestoreapi.com';
const REQUEST_TIMEOUT_MS = 10000;

const fetchJson = async (path) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${FAKESTORE_BASE_URL}${path}`, {
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`Fake Store API returned HTTP ${response.status} (${response.statusText || 'Error'}).`);
    }
    const text = await response.text();
    if (!text) {
      throw new Error('Fake Store API returned an empty response.');
    }
    return JSON.parse(text);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request to Fake Store API timed out. Please retry.');
    }
    if (err instanceof TypeError || /failed to fetch|networkerror|fetch failed/i.test(err.message)) {
      throw new Error('Unable to reach Fake Store API (fakestoreapi.com). Check your internet connection and retry.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

export const getAllProducts = () => fetchJson('/products');
export const getAllCategories = () => fetchJson('/products/categories');
export const getProductById = (id) => fetchJson(`/products/${encodeURIComponent(id)}`);
