import { DEMO_MOVIES } from '../data/demoMovies.js';

export const OMDB_BASE_URL = 'https://www.omdbapi.com/';
export const RESULTS_PER_PAGE = 10;
export const MAX_OMDB_PAGES = 100;

const REQUEST_TIMEOUT_MS = 9000;

// In-memory cache for fetched full movie details to reduce redundant OMDb calls
const detailCache = new Map();

export const getCachedMovieDetail = (imdbID) => detailCache.get(imdbID) || null;

const fetchJsonWithTimeout = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Invalid OMDb API key (401 Unauthorized). Check your key in the API Key panel.');
      }
      throw new Error(`OMDb API responded with HTTP ${response.status}.`);
    }
    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('OMDb API request timed out. Please check your connection and retry.');
    }
    if (err instanceof TypeError || /failed to fetch|networkerror/i.test(err.message)) {
      throw new Error('Network error reaching OMDb API (omdbapi.com). Check your internet connection.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Deduplicates OMDb search arrays by imdbID (OMDb occasionally returns duplicate entries).
 */
const deduplicateByImdbId = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    if (!item?.imdbID || seen.has(item.imdbID)) return false;
    seen.add(item.imdbID);
    return true;
  });
};

/**
 * Search movies via OMDb API (`?apikey=...&s=...&page=...`) or Demo Catalog fallback.
 */
export const searchMovies = async ({
  query = '',
  page = 1,
  type = '',
  year = '',
  apiKey = '',
  useDemo = false
}) => {
  const cleanQuery = query.trim();
  const safePage = Math.max(1, Math.min(MAX_OMDB_PAGES, Number(page) || 1));

  // Offline Demo Mode (when user hasn't added an OMDb API key yet)
  if (useDemo) {
    const q = cleanQuery.toLowerCase();
    const matched = DEMO_MOVIES.filter((m) => {
      if (type && m.Type !== type) return false;
      if (year && !m.Year.includes(year.trim())) return false;
      if (!q) return true;
      const hay = `${m.Title} ${m.Genre} ${m.Director} ${m.Actors} ${m.Year}`.toLowerCase();
      return hay.includes(q);
    });

    if (matched.length === 0) {
      return {
        movies: [],
        totalResults: 0,
        totalPages: 0,
        page: 1,
        source: 'demo'
      };
    }

    const totalResults = matched.length;
    const totalPages = Math.ceil(totalResults / RESULTS_PER_PAGE);
    const boundedPage = Math.min(safePage, totalPages);
    const start = (boundedPage - 1) * RESULTS_PER_PAGE;
    const slice = matched.slice(start, start + RESULTS_PER_PAGE);

    // Pre-populate cache with demo detail entries
    slice.forEach((item) => detailCache.set(item.imdbID, item));

    return {
      movies: slice,
      totalResults,
      totalPages,
      page: boundedPage,
      source: 'demo'
    };
  }

  // Live OMDb API Mode
  if (!apiKey.trim()) {
    throw new Error('OMDb API key is required for live search. Add a free key or use Demo Mode.');
  }

  if (!cleanQuery) {
    return {
      movies: [],
      totalResults: 0,
      totalPages: 0,
      page: 1,
      source: 'omdb'
    };
  }

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', apiKey.trim());
  url.searchParams.set('s', cleanQuery);
  url.searchParams.set('page', String(safePage));
  if (type) url.searchParams.set('type', type);
  if (year && /^\d{4}$/.test(year.trim())) url.searchParams.set('y', year.trim());

  const data = await fetchJsonWithTimeout(url.toString());

  if (data.Response === 'False') {
    const msg = data.Error || 'No movies found.';
    if (/movie not found/i.test(msg)) {
      return {
        movies: [],
        totalResults: 0,
        totalPages: 0,
        page: 1,
        source: 'omdb'
      };
    }
    if (/too many results/i.test(msg)) {
      throw new Error('Too many results from OMDb. Please enter a more specific movie title (3+ characters).');
    }
    throw new Error(msg);
  }

  const rawList = Array.isArray(data.Search) ? data.Search : [];
  const movies = deduplicateByImdbId(rawList).map((item) => {
    const cached = detailCache.get(item.imdbID);
    return cached ? { ...item, imdbRating: cached.imdbRating, Genre: cached.Genre } : item;
  });

  const totalResults = Number(data.totalResults) || movies.length;
  const totalPages = Math.min(MAX_OMDB_PAGES, Math.ceil(totalResults / RESULTS_PER_PAGE));

  return {
    movies,
    totalResults,
    totalPages,
    page: safePage,
    source: 'omdb'
  };
};

/**
 * Fetch complete movie details + Ratings via OMDb API (`?apikey=...&i=...&plot=full`).
 */
export const fetchMovieDetails = async ({ imdbID, apiKey = '', useDemo = false }) => {
  if (!imdbID) throw new Error('A valid IMDb ID is required.');

  // Return cached details immediately when available
  if (detailCache.has(imdbID)) {
    return detailCache.get(imdbID);
  }

  if (useDemo) {
    const demoMatch = DEMO_MOVIES.find((m) => m.imdbID === imdbID);
    if (!demoMatch) {
      throw new Error(
        `Movie "${imdbID}" is not in the offline demo catalog. Add your OMDb API key to fetch any IMDb title live.`
      );
    }
    detailCache.set(imdbID, demoMatch);
    return demoMatch;
  }

  if (!apiKey.trim()) {
    throw new Error('Add your OMDb API key to fetch live movie details and ratings.');
  }

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', apiKey.trim());
  url.searchParams.set('i', imdbID);
  url.searchParams.set('plot', 'full');

  const data = await fetchJsonWithTimeout(url.toString());

  if (data.Response === 'False') {
    throw new Error(data.Error || 'Could not load movie details from OMDb.');
  }

  detailCache.set(imdbID, data);
  return data;
};
