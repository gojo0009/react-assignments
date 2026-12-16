import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Clock,
  Calendar,
  Award,
  Globe,
  DollarSign,
  Film,
  ExternalLink,
  Loader2,
  AlertOctagon,
  RefreshCw,
  Users,
  Clapperboard
} from 'lucide-react';
import { useMovies } from '../context/MovieContext';
import { fetchMovieDetails } from '../api/omdbApi';
import { isAvailable } from '../utils/ratings';
import { MoviePoster } from '../components/MoviePoster';
import { RatingsPanel } from '../components/RatingsPanel';

export const MovieDetails = () => {
  const { imdbID } = useParams();
  const navigate = useNavigate();
  const { apiKey, useDemoMode, isFavorite, toggleFavorite } = useMovies();

  const [movie, setMovie] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDetails = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMovieDetails({
        imdbID,
        apiKey,
        useDemo: useDemoMode
      });
      setMovie(data);
    } catch (err) {
      setError(err.message || 'Unable to fetch movie details from OMDb API.');
    } finally {
      setIsLoading(false);
    }
  }, [imdbID, apiKey, useDemoMode]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (isLoading) {
    return (
      <div className="status-loading-wrap" role="status" aria-live="polite">
        <div className="loading-banner">
          <Loader2 size={19} className="spin-icon" color="#fbbf24" />
          <span>Fetching complete movie details &amp; ratings from OMDb ({imdbID})...</span>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="api-error-card" role="alert">
        <div className="api-error-icon">
          <AlertOctagon size={28} />
        </div>
        <h2 className="api-error-title">Could Not Load Movie Details</h2>
        <p className="api-error-message">{error || 'Movie details are unavailable.'}</p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" onClick={loadDetails} className="btn btn-primary">
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
          <Link to="/search" className="btn btn-secondary">
            <ArrowLeft size={15} />
            <span>Back to Search</span>
          </Link>
        </div>
      </div>
    );
  }

  const fav = isFavorite(movie.imdbID);
  const genres = isAvailable(movie.Genre)
    ? movie.Genre.split(',').map((g) => g.trim()).filter(Boolean)
    : [];
  const cast = isAvailable(movie.Actors)
    ? movie.Actors.split(',').map((a) => a.trim()).filter(Boolean)
    : [];
  const hasPosterBg = isAvailable(movie.Poster);

  return (
    <div className="movie-detail-page">
      {/* Top Action Bar */}
      <div className="detail-top-bar">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn btn-secondary btn-sm"
        >
          <ArrowLeft size={15} />
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => toggleFavorite(movie)}
            className={`btn btn-sm ${fav ? 'btn-danger' : 'btn-gold'}`}
          >
            <Heart size={15} fill={fav ? 'currentColor' : 'none'} />
            <span>{fav ? 'Saved in Favorites' : 'Add to Favorites'}</span>
          </button>

          <a
            href={`https://www.imdb.com/title/${movie.imdbID}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <span>IMDb Page</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Hero Backdrop Showcase */}
      <section className="detail-hero-card">
        {hasPosterBg && (
          <div
            className="detail-hero-backdrop"
            style={{ backgroundImage: `url(${movie.Poster})` }}
            aria-hidden="true"
          />
        )}

        <div className="detail-hero-inner">
          {/* Left Poster Column */}
          <div className="detail-poster-col">
            <div className="detail-poster-frame">
              <MoviePoster src={movie.Poster} title={movie.Title} year={movie.Year} />
            </div>
          </div>

          {/* Right Details Column */}
          <div className="detail-info-col">
            <div className="detail-badges-row">
              <span className={`movie-type-pill inline type-${(movie.Type || 'movie').toLowerCase()}`}>
                {movie.Type || 'movie'}
              </span>
              {isAvailable(movie.Rated) && (
                <span className="cert-badge">{movie.Rated}</span>
              )}
              <span className="imdb-id-pill">{movie.imdbID}</span>
            </div>

            <h1 className="detail-title">
              {movie.Title}{' '}
              {isAvailable(movie.Year) && (
                <span className="detail-year">({movie.Year})</span>
              )}
            </h1>

            {/* Quick Facts Row */}
            <div className="detail-quick-facts">
              {isAvailable(movie.Released) && (
                <span className="detail-fact-item">
                  <Calendar size={14} color="#fbbf24" />
                  <span>{movie.Released}</span>
                </span>
              )}
              {isAvailable(movie.Runtime) && (
                <span className="detail-fact-item">
                  <Clock size={14} color="#38bdf8" />
                  <span>{movie.Runtime}</span>
                </span>
              )}
              {isAvailable(movie.Country) && (
                <span className="detail-fact-item">
                  <Globe size={14} color="#a5b4fc" />
                  <span>{movie.Country}</span>
                </span>
              )}
            </div>

            {/* Genre Chips */}
            {genres.length > 0 && (
              <div className="genre-chips-row">
                {genres.map((genre) => (
                  <span key={genre} className="genre-chip">
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Full Plot Synopsis */}
            <div className="detail-plot-box">
              <h2 className="detail-sub-heading">Synopsis</h2>
              <p className="detail-plot-text">
                {isAvailable(movie.Plot)
                  ? movie.Plot
                  : 'No plot summary available from OMDb for this title.'}
              </p>
            </div>

            {/* Awards Callout */}
            {isAvailable(movie.Awards) && (
              <div className="awards-callout">
                <Award size={18} color="#fbbf24" style={{ flexShrink: 0 }} />
                <span>{movie.Awards}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ratings Section (IMDb, Rotten Tomatoes, Metacritic) */}
      <section className="detail-section-card">
        <div className="detail-section-header">
          <h2 className="detail-section-title">Ratings &amp; Critical Reception</h2>
          <span className="detail-section-sub">Aggregated via OMDb API</span>
        </div>
        <RatingsPanel movie={movie} />
      </section>

      {/* Cast, Crew & Production Metadata */}
      <section className="detail-section-card">
        <div className="detail-section-header">
          <h2 className="detail-section-title">Cast, Crew &amp; Production</h2>
        </div>

        <div className="crew-meta-grid">
          <div className="crew-meta-item">
            <span className="crew-meta-label">
              <Clapperboard size={13} /> Director
            </span>
            <strong className="crew-meta-val">
              {isAvailable(movie.Director) ? movie.Director : 'Not listed'}
            </strong>
          </div>

          <div className="crew-meta-item">
            <span className="crew-meta-label">
              <Film size={13} /> Writer
            </span>
            <strong className="crew-meta-val">
              {isAvailable(movie.Writer) ? movie.Writer : 'Not listed'}
            </strong>
          </div>

          <div className="crew-meta-item">
            <span className="crew-meta-label">
              <Globe size={13} /> Language
            </span>
            <strong className="crew-meta-val">
              {isAvailable(movie.Language) ? movie.Language : 'Not listed'}
            </strong>
          </div>

          <div className="crew-meta-item">
            <span className="crew-meta-label">
              <DollarSign size={13} /> Box Office
            </span>
            <strong className="crew-meta-val" style={{ color: '#34d399' }}>
              {isAvailable(movie.BoxOffice) ? movie.BoxOffice : 'N/A'}
            </strong>
          </div>
        </div>

        {cast.length > 0 && (
          <div className="cast-section">
            <div className="crew-meta-label" style={{ marginBottom: '0.65rem' }}>
              <Users size={13} /> Starring Cast
            </div>
            <div className="cast-chips-grid">
              {cast.map((actor) => (
                <span key={actor} className="cast-chip">
                  {actor}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
