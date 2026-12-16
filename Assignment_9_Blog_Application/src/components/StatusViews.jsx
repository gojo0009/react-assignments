import React from 'react';
import { Link } from 'react-router-dom';
import {
  Loader2,
  AlertOctagon,
  RefreshCw,
  FileText,
  PenSquare,
  RotateCcw,
  Terminal
} from 'lucide-react';

/**
 * Loading Indicator while fetching data from JSON Server
 */
export const LoadingState = ({
  message = 'Loading blog posts from JSON Server...',
  showSkeletons = false
}) => {
  return (
    <div className="status-loading-wrap" role="status" aria-live="polite">
      <div className="loading-banner">
        <Loader2 size={20} className="spin-icon" color="#818cf8" />
        <span>{message}</span>
      </div>

      {showSkeletons && (
        <div className="blogs-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="skeleton-card" aria-hidden="true">
              <div className="skeleton-cover shimmer" />
              <div className="skeleton-body">
                <div className="skeleton-line short shimmer" />
                <div className="skeleton-line title shimmer" />
                <div className="skeleton-line shimmer" />
                <div className="skeleton-line mid shimmer" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/**
 * Error message display when a JSON Server API request fails
 */
export const ApiErrorState = ({
  title = 'Failed to Communicate with Blog API',
  message,
  onRetry = null
}) => {
  return (
    <div className="api-error-card" role="alert">
      <div className="api-error-icon">
        <AlertOctagon size={30} />
      </div>
      <h2 className="api-error-title">{title}</h2>
      <p className="api-error-message">{message}</p>

      <div className="api-error-hint">
        <Terminal size={15} color="#7dd3fc" />
        <span>
          Run <code>npm run server</code> (or <code>npm run dev:all</code>) inside{' '}
          <code>Assignment_9_Blog_Application</code> to start JSON Server on port <code>3001</code>.
        </span>
      </div>

      <div className="api-error-actions">
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn btn-primary">
            <RefreshCw size={15} />
            <span>Retry API Request</span>
          </button>
        )}
        <Link to="/blogs" className="btn btn-secondary">
          <span>Back to Feed</span>
        </Link>
      </div>
    </div>
  );
};

/**
 * Appropriate message when no blogs are available (or no keyword matches)
 */
export const EmptyBlogsState = ({
  searchQuery = '',
  hasActiveFilters = false,
  onResetFilters = null
}) => {
  const isFiltered = Boolean(searchQuery) || hasActiveFilters;

  return (
    <div className="empty-state">
      <div className="empty-icon">
        <FileText size={30} />
      </div>

      <h3 className="empty-title">
        {isFiltered ? 'No Matching Blog Posts Found' : 'No Blog Posts Available Yet'}
      </h3>

      <p className="empty-desc">
        {searchQuery
          ? `We couldn't find any articles matching "${searchQuery}". Try searching another keyword or clearing active filters.`
          : hasActiveFilters
            ? 'No blog posts match your active category or media filters. Reset filters to view all published articles.'
            : 'Your db.json blog collection is currently empty. Write and publish your first text, image, or video article now.'}
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {isFiltered && onResetFilters && (
          <button type="button" onClick={onResetFilters} className="btn btn-secondary">
            <RotateCcw size={15} />
            <span>Clear Search &amp; Filters</span>
          </button>
        )}
        <Link to="/create" className="btn btn-primary">
          <PenSquare size={15} />
          <span>Write New Blog</span>
        </Link>
      </div>
    </div>
  );
};
