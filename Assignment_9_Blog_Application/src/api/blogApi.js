import { countWords, MAX_BLOG_WORDS } from '../utils/wordCount.js';

export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:3001/blogs';

const REQUEST_TIMEOUT_MS = 8000;

const request = async (url, options = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('The requested blog post could not be found (404).');
      }
      throw new Error(`API request failed with status ${response.status} (${response.statusText || 'Error'}).`);
    }

    // DELETE requests in JSON Server may return empty object or 204
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(
        `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s while contacting ${API_BASE_URL}. Please ensure JSON Server is running.`
      );
    }
    if (err instanceof TypeError || /failed to fetch|networkerror|fetch failed/i.test(err.message)) {
      throw new Error(
        `Unable to connect to JSON Server at ${API_BASE_URL}. Start the mock REST API using "npm run server" in Assignment_9_Blog_Application.`
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

const assertContentWithinWordLimit = (content) => {
  const words = countWords(content);
  if (words > MAX_BLOG_WORDS) {
    throw new Error(
      `Blog content has ${words} words, exceeding the strict ${MAX_BLOG_WORDS}-word maximum limit.`
    );
  }
  return words;
};

/**
 * GET /blogs (supports JSON Server full-text ?q=keyword search)
 */
export const fetchBlogs = async (keyword = '') => {
  const params = new URLSearchParams();
  params.set('_sort', 'createdAt');
  params.set('_order', 'desc');
  if (keyword && keyword.trim()) {
    params.set('q', keyword.trim());
  }
  const data = await request(`${API_BASE_URL}?${params.toString()}`, { method: 'GET' });
  return Array.isArray(data) ? data : [];
};

/**
 * GET /blogs/:id
 */
export const fetchBlogById = async (id) => {
  if (!id) throw new Error('Blog ID is required.');
  return request(`${API_BASE_URL}/${encodeURIComponent(id)}`, { method: 'GET' });
};

/**
 * POST /blogs
 */
export const createBlog = async (blogInput) => {
  const wordCount = assertContentWithinWordLimit(blogInput.content);
  const now = new Date().toISOString();

  const payload = {
    id: `blog-${Date.now()}`,
    title: blogInput.title.trim(),
    excerpt: (blogInput.excerpt || '').trim() || blogInput.content.trim().slice(0, 160),
    author: (blogInput.author || 'Anonymous').trim(),
    category: blogInput.category || 'Engineering',
    tags: Array.isArray(blogInput.tags) ? blogInput.tags : [],
    coverImage: (blogInput.coverImage || '').trim(),
    content: blogInput.content.trim(),
    media: Array.isArray(blogInput.media) ? blogInput.media : [],
    wordCount,
    createdAt: now,
    updatedAt: now
  };

  return request(API_BASE_URL, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

/**
 * PUT /blogs/:id
 */
export const updateBlog = async (id, blogInput, existingCreatedAt = null) => {
  if (!id) throw new Error('Blog ID is required to update.');
  const wordCount = assertContentWithinWordLimit(blogInput.content);
  const now = new Date().toISOString();

  const payload = {
    id,
    title: blogInput.title.trim(),
    excerpt: (blogInput.excerpt || '').trim() || blogInput.content.trim().slice(0, 160),
    author: (blogInput.author || 'Anonymous').trim(),
    category: blogInput.category || 'Engineering',
    tags: Array.isArray(blogInput.tags) ? blogInput.tags : [],
    coverImage: (blogInput.coverImage || '').trim(),
    content: blogInput.content.trim(),
    media: Array.isArray(blogInput.media) ? blogInput.media : [],
    wordCount,
    createdAt: existingCreatedAt || blogInput.createdAt || now,
    updatedAt: now
  };

  return request(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
};

/**
 * DELETE /blogs/:id
 */
export const deleteBlog = async (id) => {
  if (!id) throw new Error('Blog ID is required to delete.');
  await request(`${API_BASE_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return id;
};
