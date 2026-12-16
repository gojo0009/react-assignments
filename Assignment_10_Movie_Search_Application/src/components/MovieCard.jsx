import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, Calendar, Eye } from 'lucide-react';
import { useMovies } from '../context/MovieContext';
import { MoviePoster } from './MoviePoster';

export const MovieCard = ({ movie }) => {
  const { isFavorite, toggleFavorite } = useMovies();
  const fav = isFavorite(movie.imdbID);
  const hasRating = movie.imdbRating && movie.imdbRating !== 'N/A';

  return (
    <article className="movie-card">
      {/* Poster Container */}
      <div className="movie-card-poster-wrap">
        <Link to={`/movie/${movie.imdbID}`} className="movie-poster-link">
          <MoviePoster src={movie.Poster} title={movie.Title} year={movie.Year} />
        </Link>

        {/* Top-Left Media Type Badge */}
        <span className={`movie-type-pill type-${(movie.Type || 'movie').toLowerCase()}`}>
          {movie.Type || 'movie'}
        </span>

        {/* Top-Right Favorite Toggle Heart */}
        <button
          type="button"
          className={`movie-fav-btn ${fav ? 'favorited' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(movie);
          }}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${movie.Title} from favorites` : `Add ${movie.Title} to favorites`}
          title={fav ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
        </button>

        {/* Bottom-Left IMDb Rating Badge (shown when rating is available or cached) */}
        {hasRating && (
          <span className="movie-rating-badge">
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            <span>{movie.imdbRating}</span>
          </span>
        )}
      </div>

      {/* Movie Info Body */}
      <div className="movie-card-body">
        <Link to={`/movie/${movie.imdbID}`} className="movie-title-link">
          <h3 className="movie-card-title" title={movie.Title}>
            {movie.Title}
          </h3>
        </Link>

        <div className="movie-card-meta">
          <span className="movie-meta-year">
            <Calendar size={12} />
            <span>{movie.Year}</span>
          </span>
          <span className="movie-imdb-id">{movie.imdbID}</span>
        </div>

        <div className="movie-card-footer">
          <Link to={`/movie/${movie.imdbID}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            <Eye size={14} />
            <span>View Details</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
