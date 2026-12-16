import React from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Search, Heart, Film, Tv, Star, Clock, X } from 'lucide-react';
import { useMovies } from '../context/MovieContext';
import { MoviePoster } from './MoviePoster';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile = () => {} }) => {
  const { favorites, recentSearches, removeFavorite } = useMovies();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const activeType = params.get('type') || '';

  return (
    <>
      {isMobileOpen && (
        <div className="sidebar-mobile-backdrop" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        {/* Navigation */}
        <div>
          <div className="sidebar-heading">Navigation</div>
          <div className="sidebar-menu">
            <NavLink
              to="/search"
              end
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `sidebar-link ${isActive && !activeType ? 'active' : ''}`
              }
            >
              <div className="sidebar-link-left">
                <Search size={16} />
                <span>Movie Search</span>
              </div>
            </NavLink>

            <NavLink
              to="/favorites"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <Heart size={16} color="#fb7185" />
                <span>My Favorites</span>
              </div>
              <span className="sidebar-count">{favorites.length}</span>
            </NavLink>
          </div>
        </div>

        {/* Browse Filters */}
        <div>
          <div className="sidebar-heading">Browse Format</div>
          <div className="sidebar-menu">
            <Link
              to="/search?type=movie"
              onClick={onCloseMobile}
              className={`sidebar-link ${activeType === 'movie' ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <Film size={15} color="#f59e0b" />
                <span>Feature Films</span>
              </div>
            </Link>

            <Link
              to="/search?type=series"
              onClick={onCloseMobile}
              className={`sidebar-link ${activeType === 'series' ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <Tv size={15} color="#38bdf8" />
                <span>TV Series</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Saved Favorites — Select Directly From Sidebar */}
        <div className="sidebar-favorites-section">
          <div className="sidebar-heading-row">
            <span className="sidebar-heading" style={{ marginBottom: 0 }}>
              Select From Favorites
            </span>
            {favorites.length > 0 && (
              <Link to="/favorites" onClick={onCloseMobile} className="sidebar-see-all">
                See all
              </Link>
            )}
          </div>

          {favorites.length === 0 ? (
            <div className="sidebar-empty-fav">
              Click the heart icon on any movie to save &amp; select it here.
            </div>
          ) : (
            <div className="sidebar-fav-list">
              {favorites.slice(0, 6).map((fav) => (
                <div key={fav.imdbID} className="sidebar-fav-item">
                  <Link
                    to={`/movie/${fav.imdbID}`}
                    onClick={onCloseMobile}
                    className="sidebar-fav-link"
                  >
                    <div className="sidebar-fav-thumb">
                      <MoviePoster src={fav.Poster} title={fav.Title} />
                    </div>
                    <div className="sidebar-fav-info">
                      <span className="sidebar-fav-title">{fav.Title}</span>
                      <span className="sidebar-fav-meta">
                        {fav.Year}
                        {fav.imdbRating && fav.imdbRating !== 'N/A' && (
                          <>
                            {' '}&bull; <Star size={10} fill="#f59e0b" color="#f59e0b" /> {fav.imdbRating}
                          </>
                        )}
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className="sidebar-fav-remove"
                    onClick={() => removeFavorite(fav.imdbID)}
                    title={`Remove ${fav.Title}`}
                    aria-label={`Remove ${fav.Title} from favorites`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div>
            <div className="sidebar-heading">Recent Searches</div>
            <div className="sidebar-recent-chips">
              {recentSearches.slice(0, 6).map((term) => (
                <Link
                  key={term}
                  to={`/search?q=${encodeURIComponent(term)}&page=1`}
                  onClick={onCloseMobile}
                  className="sidebar-recent-chip"
                >
                  <Clock size={11} />
                  <span>{term}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
