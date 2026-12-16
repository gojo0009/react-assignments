import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  AlertOctagon,
  RefreshCw,
  Film,
  Loader2,
  Sparkles
} from 'lucide-react';
import { useMovies } from '../context/MovieContext';
import { searchMovies } from '../api/omdbApi';
import { ApiKeyPanel } from '../components/ApiKeyPanel';
import { MovieCard } from '../components/MovieCard';
import { Pagination } from '../components/Pagination';

const SUGGESTED_QUERIES = [
  'Batman',
  'Inception',
  'Interstellar',
  'Dune',
  'Matrix',
  'Avengers',
  'Oppenheimer',
  'Breaking Bad'
];

export const MovieSearch = () => {
  const { apiKey, useDemoMode, recordSearchTerm } = useMovies();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const urlPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const urlType = searchParams.get('type') || '';
  const urlYear = searchParams.get('year') || '';

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [typeInput, setTypeInput] = useState(urlType);
  const [yearInput, setYearInput] = useState(urlYear);

  const [results, setResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activePage, setActivePage] = useState(urlPage);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Keep form inputs synced when navigating via sidebar/recent chips/back button
  useEffect(() => {
    setQueryInput(urlQuery);
    setTypeInput(urlType);
    setYearInput(urlYear);
  }, [urlQuery, urlType, urlYear]);

  // In Live OMDb mode, OMDb requires a non-empty query; default to "Batman" for first-load showcase
  const effectiveQuery = urlQuery || (useDemoMode ? '' : 'Batman');

  const executeSearch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await searchMovies({
        query: effectiveQuery,
        page: urlPage,
        type: urlType,
        year: urlYear,
        apiKey,
        useDemo: useDemoMode
      });
      setResults(data.movies);
      setTotalResults(data.totalResults);
      setTotalPages(data.totalPages);
      setActivePage(data.page);
    } catch (err) {
      setError(err.message || 'Failed to fetch movies from OMDb API.');
      setResults([]);
      setTotalResults(0);
      setTotalPages(0);
    } finally {
      setIsLoading(false);
    }
  }, [effectiveQuery, urlPage, urlType, urlYear, apiKey, useDemoMode]);

  useEffect(() => {
    executeSearch();
  }, [executeSearch]);

  const applySearch = (nextQuery, nextType = typeInput, nextYear = yearInput, nextPage = 1) => {
    const params = new URLSearchParams();
    const cleaned = nextQuery.trim();
    if (cleaned) {
      params.set('q', cleaned);
      recordSearchTerm(cleaned);
    }
    if (nextType) params.set('type', nextType);
    if (nextYear && /^\d{4}$/.test(nextYear.trim())) params.set('year', nextYear.trim());
    if (nextPage > 1) params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    applySearch(queryInput, typeInput, yearInput, 1);
  };

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    if (!urlQuery && !useDemoMode && effectiveQuery) {
      params.set('q', effectiveQuery);
    }
    params.set('page', String(newPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setQueryInput('');
    setTypeInput('');
    setYearInput('');
    setSearchParams({});
  };

  const hasFilters = Boolean(urlQuery || urlType || urlYear);

  return (
    <div className="page-stack">
      {/* OMDb API Key Configuration Panel */}
      <ApiKeyPanel />

      {/* Hero Search Header */}
      <section className="search-hero-card">
        <div className="search-hero-top">
          <div>
            <h1 className="hero-title">
              <span>Discover Movies &amp; Series</span>
              <span className="header-pill-badge">OMDb API</span>
            </h1>
            <p className="hero-subtitle">
              Search millions of titles, inspect posters &amp; ratings (IMDb, Rotten Tomatoes, Metacritic), browse paginated results, and curate your Favorites.
            </p>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleFormSubmit} className="movie-search-form">
          <div className="search-input-main">
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search movie or series title (e.g., Inception, Batman, Dune)..."
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              aria-label="Search movies"
            />
            {queryInput && (
              <button
                type="button"
                className="search-clear-x"
                onClick={() => setQueryInput('')}
                aria-label="Clear search input"
              >
                &times;
              </button>
            )}
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by media type"
              value={typeInput}
              onChange={(e) => {
                setTypeInput(e.target.value);
                applySearch(queryInput, e.target.value, yearInput, 1);
              }}
            >
              <option value="">All Formats</option>
              <option value="movie">Movies</option>
              <option value="series">TV Series</option>
              <option value="episode">Episodes</option>
            </select>
          </div>

          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            className="year-filter-input"
            placeholder="Year"
            value={yearInput}
            onChange={(e) => setYearInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
            aria-label="Filter by release year"
          />

          <button type="submit" className="btn btn-primary">
            <Search size={15} />
            <span>Search</span>
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="btn btn-secondary"
              title="Reset search and filters"
            >
              <RotateCcw size={15} />
            </button>
          )}
        </form>

        {/* Quick Search Chips */}
        <div className="suggestion-chips-row">
          <span className="suggestion-label">
            <Sparkles size={13} color="#fbbf24" />
            <span>Quick Search:</span>
          </span>
          {SUGGESTED_QUERIES.map((term) => (
            <button
              key={term}
              type="button"
              className={`suggestion-chip ${
                effectiveQuery.toLowerCase() === term.toLowerCase() ? 'active' : ''
              }`}
              onClick={() => applySearch(term, typeInput, yearInput, 1)}
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {/* Results Header Bar */}
      {!isLoading && !error && results.length > 0 && (
        <div className="results-summary-bar">
          <div className="results-summary-left">
            {effectiveQuery ? (
              <span>
                Results for <strong style={{ color: '#ffffff' }}>&ldquo;{effectiveQuery}&rdquo;</strong>
              </span>
            ) : (
              <span>
                Featured <strong style={{ color: '#ffffff' }}>Demo Cinema Catalog</strong>
              </span>
            )}
            {urlType && <span className="filter-active-tag">{urlType}</span>}
            {urlYear && <span className="filter-active-tag">{urlYear}</span>}
          </div>

          <span className="results-count-pill">
            {totalResults.toLocaleString()} {totalResults === 1 ? 'title' : 'titles'} found
          </span>
        </div>
      )}

      {/* Loading / Error / Empty / Movie Poster Grid */}
      {isLoading ? (
        <div className="status-loading-wrap" role="status" aria-live="polite">
          <div className="loading-banner">
            <Loader2 size={18} className="spin-icon" color="#fbbf24" />
            <span>
              {useDemoMode
                ? 'Loading cinema catalog...'
                : `Searching OMDb API for "${effectiveQuery}" (Page ${urlPage})...`}
            </span>
          </div>

          <div className="movies-grid">
            {Array.from({ length: 10 }, (_, idx) => (
              <div key={idx} className="movie-skeleton-card" aria-hidden="true">
                <div className="movie-skeleton-poster shimmer" />
                <div className="movie-skeleton-body">
                  <div className="skeleton-line title shimmer" />
                  <div className="skeleton-line short shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="api-error-card" role="alert">
          <div className="api-error-icon">
            <AlertOctagon size={28} />
          </div>
          <h2 className="api-error-title">OMDb Search Request Failed</h2>
          <p className="api-error-message">{error}</p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" onClick={executeSearch} className="btn btn-primary">
              <RefreshCw size={15} />
              <span>Retry Search</span>
            </button>
            {hasFilters && (
              <button type="button" onClick={handleClearFilters} className="btn btn-secondary">
                <RotateCcw size={15} />
                <span>Reset Query</span>
              </button>
            )}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Film size={30} />
          </div>
          <h3 className="empty-title">No Movies Found</h3>
          <p className="empty-desc">
            No titles matched{' '}
            {effectiveQuery ? `"${effectiveQuery}"` : 'your current filters'}. Try another title, remove the release year filter, or pick one of the quick-search suggestions above.
          </p>
          <button type="button" onClick={handleClearFilters} className="btn btn-primary btn-sm">
            <RotateCcw size={14} />
            <span>Reset Search</span>
          </button>
        </div>
      ) : (
        <>
          <div className="movies-grid">
            {results.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>

          {/* Pagination Controls */}
          <Pagination
            currentPage={activePage}
            totalPages={totalPages}
            totalResults={totalResults}
            onPageChange={handlePageChange}
            disabled={isLoading}
          />
        </>
      )}
    </div>
  );
};
