import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  PenSquare,
  RefreshCw,
  LayoutGrid,
  List,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Video,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { useBlogs } from '../context/BlogContext';
import { fetchBlogs } from '../api/blogApi';
import { BLOG_CATEGORIES } from '../utils/media';
import { countWords } from '../utils/wordCount';
import { BlogCard } from '../components/BlogCard';
import { Modal } from '../components/Modal';
import { LoadingState, ApiErrorState, EmptyBlogsState } from '../components/StatusViews';

export const BlogList = () => {
  const { blogs, isLoading, error, loadBlogs, removeBlog, notify } = useBlogs();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL-synced filters
  const urlQuery = searchParams.get('q') || '';
  const categoryFilter = searchParams.get('category') || 'all';
  const mediaFilter = searchParams.get('media') || 'all';
  const sortBy = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [viewMode, setViewMode] = useState('grid');

  // Server-backed keyword search state
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // Delete modal state
  const [deletingBlog, setDeletingBlog] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep input synchronized if URL query changes externally
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const updateParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (!value || value === 'all' || (key === 'sort' && value === 'newest')) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Debounce keyword input into URL ?q=...
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== urlQuery) {
        updateParam('q', searchInput.trim());
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlQuery, updateParam]);

  // Execute live JSON Server keyword search (?q=keyword) whenever urlQuery changes
  const runKeywordSearch = useCallback(async (keyword) => {
    if (!keyword) {
      setSearchResults(null);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    try {
      const data = await fetchBlogs(keyword);
      setSearchResults(data);
    } catch (err) {
      setSearchError(err.message || 'Search request to JSON Server failed.');
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    runKeywordSearch(urlQuery);
  }, [urlQuery, runKeywordSearch]);

  // Keep searchResults in sync if an item is deleted while searching
  const activeSourceList = useMemo(() => {
    if (urlQuery && searchResults !== null) {
      const existingIds = new Set(blogs.map((b) => b.id));
      return searchResults.filter((item) => existingIds.has(item.id));
    }
    return blogs;
  }, [urlQuery, searchResults, blogs]);

  // Apply category, media, and sort filters
  const displayedBlogs = useMemo(() => {
    const filtered = activeSourceList.filter((blog) => {
      if (categoryFilter !== 'all' && blog.category !== categoryFilter) return false;
      const m = Array.isArray(blog.media) ? blog.media : [];
      if (mediaFilter === 'images' && !blog.coverImage && !m.some((x) => x.type === 'image')) {
        return false;
      }
      if (mediaFilter === 'videos' && !m.some((x) => x.type === 'video')) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const wordsA = a.wordCount || countWords(a.content);
      const wordsB = b.wordCount || countWords(b.content);
      switch (sortBy) {
        case 'oldest':
          return (a.createdAt || '').localeCompare(b.createdAt || '');
        case 'title':
          return (a.title || '').localeCompare(b.title || '');
        case 'longest':
          return wordsB - wordsA;
        case 'shortest':
          return wordsA - wordsB;
        case 'newest':
        default:
          return (b.createdAt || '').localeCompare(a.createdAt || '');
      }
    });
  }, [activeSourceList, categoryFilter, mediaFilter, sortBy]);

  // Dashboard metrics
  const stats = useMemo(() => {
    const totalWords = blogs.reduce((acc, b) => acc + (b.wordCount || countWords(b.content)), 0);
    const withImages = blogs.filter(
      (b) => b.coverImage || (Array.isArray(b.media) && b.media.some((m) => m.type === 'image'))
    ).length;
    const withVideos = blogs.filter(
      (b) => Array.isArray(b.media) && b.media.some((m) => m.type === 'video')
    ).length;
    return { total: blogs.length, totalWords, withImages, withVideos };
  }, [blogs]);

  const hasActiveFilters =
    Boolean(urlQuery) || categoryFilter !== 'all' || mediaFilter !== 'all';

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const handleRetry = () => {
    loadBlogs();
    if (urlQuery) runKeywordSearch(urlQuery);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBlog) return;
    setIsDeleting(true);
    try {
      await removeBlog(deletingBlog.id);
      if (searchResults) {
        setSearchResults((prev) => prev.filter((item) => item.id !== deletingBlog.id));
      }
      setDeletingBlog(null);
    } catch (err) {
      notify(err.message || 'Failed to delete blog post.', 'danger');
    } finally {
      setIsDeleting(false);
    }
  };

  const activeError = error || searchError;
  const activeLoading = isLoading || isSearching;

  return (
    <div className="page-stack">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Blog Studio</span>
            <span className="header-pill-badge">REST CRUD</span>
          </h1>
          <p>
            Create, read, update, search, and delete multimedia blog articles backed by JSON Server.
          </p>
        </div>

        <div className="header-actions-wrap">
          <button
            type="button"
            onClick={handleRetry}
            className="btn btn-secondary"
            disabled={activeLoading}
            title="Refresh posts from JSON Server"
          >
            <RefreshCw size={15} className={activeLoading ? 'spin-icon' : ''} />
            <span>Refresh</span>
          </button>

          <Link to="/create" className="btn btn-primary">
            <PenSquare size={16} />
            <span>Write New Blog</span>
          </Link>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}>
          <div className="stat-header">
            <span className="stat-title">Published Articles</span>
            <div className="stat-icon-box" style={{ background: 'rgba(99, 102, 241, 0.16)', color: '#a5b4fc' }}>
              <BookOpen size={19} />
            </div>
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-subtext">Stored in db.json /blogs</div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #10b981, #34d399)' }}>
          <div className="stat-header">
            <span className="stat-title">Total Words Written</span>
            <div className="stat-icon-box" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#34d399' }}>
              <FileText size={19} />
            </div>
          </div>
          <div className="stat-value">{stats.totalWords.toLocaleString()}</div>
          <div className="stat-subtext">Max 1,000 words per post</div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #ec4899, #a855f7)' }}>
          <div className="stat-header">
            <span className="stat-title">Visual Articles</span>
            <div className="stat-icon-box" style={{ background: 'rgba(236, 72, 153, 0.16)', color: '#f472b6' }}>
              <ImageIcon size={19} />
            </div>
          </div>
          <div className="stat-value">{stats.withImages}</div>
          <div className="stat-subtext">Posts featuring images</div>
        </div>

        <div className="stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #06b6d4, #3b82f6)' }}>
          <div className="stat-header">
            <span className="stat-title">Video Stories</span>
            <div className="stat-icon-box" style={{ background: 'rgba(6, 182, 212, 0.16)', color: '#38bdf8' }}>
              <Video size={19} />
            </div>
          </div>
          <div className="stat-value">{stats.withVideos}</div>
          <div className="stat-subtext">YouTube, Vimeo &amp; HTML5 clips</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="filter-bar">
        <div className="filter-search-box">
          {isSearching ? (
            <Loader2 size={16} className="spin-icon" color="#818cf8" />
          ) : (
            <Search size={16} color="var(--text-muted)" />
          )}
          <input
            type="text"
            placeholder="Search blogs by keyword (title, body, author, category, or tags)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search blogs by keyword"
          />
          {searchInput && (
            <button
              type="button"
              className="search-clear-x"
              onClick={() => {
                setSearchInput('');
                updateParam('q', '');
              }}
              aria-label="Clear search keyword"
            >
              &times;
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="select-wrapper">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => updateParam('category', e.target.value)}
            >
              <option value="all">All Categories</option>
              {BLOG_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Filter by media type"
              value={mediaFilter}
              onChange={(e) => updateParam('media', e.target.value)}
            >
              <option value="all">All Media</option>
              <option value="images">With Images</option>
              <option value="videos">With Videos</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              aria-label="Sort blogs"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A–Z)</option>
              <option value="longest">Longest Read</option>
              <option value="shortest">Shortest Read</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-secondary btn-sm"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}

          <div className="view-toggle-btns" role="group" aria-label="View layout">
            <button
              type="button"
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Card Grid View"
              aria-label="Card Grid View"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
              aria-label="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Search Result Count Indicator */}
      {urlQuery && !activeLoading && !activeError && (
        <div className="search-info-bar">
          <span>
            Showing <strong>{displayedBlogs.length}</strong>{' '}
            {displayedBlogs.length === 1 ? 'result' : 'results'} for keyword{' '}
            <code className="search-keyword-tag">"{urlQuery}"</code>
          </span>
          <button type="button" onClick={handleResetFilters} className="search-clear-link">
            Clear search
          </button>
        </div>
      )}

      {/* Main Content States: Loading -> Error -> Empty -> Populated Feed */}
      {activeLoading ? (
        <LoadingState
          message={
            urlQuery
              ? `Searching JSON Server for "${urlQuery}"...`
              : 'Fetching blog articles from JSON Server...'
          }
          showSkeletons
        />
      ) : activeError ? (
        <ApiErrorState
          title="Unable to Load Blog Articles"
          message={activeError}
          onRetry={handleRetry}
        />
      ) : displayedBlogs.length === 0 ? (
        <EmptyBlogsState
          searchQuery={urlQuery}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />
      ) : (
        <div className={viewMode === 'list' ? 'blogs-list' : 'blogs-grid'}>
          {displayedBlogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
              viewMode={viewMode}
              onDeleteClick={(target) => setDeletingBlog(target)}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingBlog)}
        onClose={() => !isDeleting && setDeletingBlog(null)}
        onConfirm={handleConfirmDelete}
        isSubmitting={isDeleting}
        title="Delete Blog Post?"
        message={
          deletingBlog
            ? `Are you sure you want to permanently delete "${deletingBlog.title}" from db.json? This action cannot be undone.`
            : ''
        }
        confirmText="Delete Permanently"
        isDanger
      />
    </div>
  );
};
