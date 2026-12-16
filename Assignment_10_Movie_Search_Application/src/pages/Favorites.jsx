import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  Search,
  Trash2,
  Star,
  Film,
  Tv,
  Compass,
  RotateCcw
} from 'lucide-react';
import { useMovies } from '../context/MovieContext';
import { MovieCard } from '../components/MovieCard';
import { Modal } from '../components/Modal';

export const Favorites = () => {
  const { favorites, clearFavorites } = useMovies();

  const [filterQuery, setFilterQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('added-desc');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const stats = useMemo(() => {
    const moviesCount = favorites.filter((f) => f.Type === 'movie').length;
    const seriesCount = favorites.filter((f) => f.Type === 'series').length;
    const rated = favorites
      .map((f) => parseFloat(f.imdbRating))
      .filter((n) => Number.isFinite(n));
    const avgRating =
      rated.length > 0
        ? (rated.reduce((s, n) => s + n, 0) / rated.length).toFixed(1)
        : '—';
    return { moviesCount, seriesCount, avgRating };
  }, [favorites]);

  const filteredFavorites = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const matched = favorites.filter((item) => {
      if (typeFilter !== 'all' && item.Type !== typeFilter) return false;
      if (q) {
        const hay = `${item.Title} ${item.Year} ${item.Genre || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'rating-desc':
          return (parseFloat(b.imdbRating) || 0) - (parseFloat(a.imdbRating) || 0);
        case 'year-desc':
          return (parseInt(b.Year, 10) || 0) - (parseInt(a.Year, 10) || 0);
        case 'title-asc':
          return (a.Title || '').localeCompare(b.Title || '');
        case 'added-desc':
        default:
          return (b.addedAt || 0) - (a.addedAt || 0);
      }
    });
  }, [favorites, filterQuery, typeFilter, sortBy]);

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>My Favorites Watchlist</span>
            <span className="header-pill-badge">{favorites.length} Saved</span>
          </h1>
          <p>
            Select any saved title to inspect full Movie Details &amp; Ratings, or manage your watchlist persisted in localStorage.
          </p>
        </div>

        <div className="header-actions-wrap">
          <Link to="/search" className="btn btn-secondary">
            <Compass size={15} />
            <span>Discover More</span>
          </Link>

          {favorites.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="btn btn-danger"
            >
              <Trash2 size={15} />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Favorites Summary KPIs */}
      {favorites.length > 0 && (
        <div className="stats-grid">
          <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f43f5e, #ec4899)' }}>
            <div className="stat-header">
              <span className="stat-title">Total Favorites</span>
              <div className="stat-icon-box" style={{ background: 'rgba(244, 63, 94, 0.16)', color: '#fb7185' }}>
                <Heart size={18} />
              </div>
            </div>
            <div className="stat-value">{favorites.length}</div>
            <div className="stat-subtext">Persisted in browser localStorage</div>
          </div>

          <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f59e0b, #fbbf24)' }}>
            <div className="stat-header">
              <span className="stat-title">Avg. IMDb Score</span>
              <div className="stat-icon-box" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24' }}>
                <Star size={18} />
              </div>
            </div>
            <div className="stat-value">{stats.avgRating}</div>
            <div className="stat-subtext">Across rated saved titles</div>
          </div>

          <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}>
            <div className="stat-header">
              <span className="stat-title">Feature Films</span>
              <div className="stat-icon-box" style={{ background: 'rgba(99, 102, 241, 0.16)', color: '#a5b4fc' }}>
                <Film size={18} />
              </div>
            </div>
            <div className="stat-value">{stats.moviesCount}</div>
            <div className="stat-subtext">Movies in watchlist</div>
          </div>

          <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #06b6d4, #3b82f6)' }}>
            <div className="stat-header">
              <span className="stat-title">TV Series</span>
              <div className="stat-icon-box" style={{ background: 'rgba(6, 182, 212, 0.16)', color: '#38bdf8' }}>
                <Tv size={18} />
              </div>
            </div>
            <div className="stat-value">{stats.seriesCount}</div>
            <div className="stat-subtext">Series in watchlist</div>
          </div>
        </div>
      )}

      {/* Filter Toolbar inside Favorites */}
      {favorites.length > 0 && (
        <div className="filter-bar">
          <div className="filter-search-box">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Filter saved favorites by title, year, or genre..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              aria-label="Filter favorites"
            />
            {filterQuery && (
              <button
                type="button"
                className="search-clear-x"
                onClick={() => setFilterQuery('')}
                aria-label="Clear filter"
              >
                &times;
              </button>
            )}
          </div>

          <div className="filter-controls">
            <div className="select-wrapper">
              <select
                aria-label="Filter favorites by format"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Formats</option>
                <option value="movie">Movies</option>
                <option value="series">TV Series</option>
              </select>
            </div>

            <div className="select-wrapper">
              <select
                aria-label="Sort favorites"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="added-desc">Recently Added</option>
                <option value="rating-desc">Highest IMDb Rating</option>
                <option value="year-desc">Newest Release Year</option>
                <option value="title-asc">Title (A–Z)</option>
              </select>
            </div>

            {(filterQuery || typeFilter !== 'all') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setFilterQuery('');
                  setTypeFilter('all');
                }}
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Favorites Grid or Empty State */}
      {favorites.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ color: '#fb7185' }}>
            <Heart size={30} />
          </div>
          <h3 className="empty-title">Your Favorites List is Empty</h3>
          <p className="empty-desc">
            Search for movies or series and click the heart icon on any poster card or details page to build your personal watchlist.
          </p>
          <Link to="/search" className="btn btn-primary">
            <Search size={15} />
            <span>Explore Movies</span>
          </Link>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-title">No Saved Favorites Match Your Filter</h3>
          <p className="empty-desc">Try clearing your filter keyword or format selection.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFilterQuery('');
              setTypeFilter('all');
            }}
          >
            <RotateCcw size={14} />
            <span>Show All {favorites.length} Favorites</span>
          </button>
        </div>
      ) : (
        <div className="movies-grid">
          {filteredFavorites.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}

      <Modal
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={clearFavorites}
        title="Clear All Favorites?"
        message={`This will remove all ${favorites.length} saved titles from your Favorites watchlist.`}
        confirmText="Clear Watchlist"
        isDanger
      />
    </div>
  );
};
