import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchMovieDetails } from '../api/omdbApi';

const MovieContext = createContext();

const STORAGE_KEYS = {
  API_KEY: 'cineflow_omdb_api_key_v1',
  FAVORITES: 'cineflow_favorites_v1',
  RECENT: 'cineflow_recent_searches_v1'
};

const ENV_API_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OMDB_API_KEY) || '';

export const MovieProvider = ({ children }) => {
  const [apiKey, setApiKeyState] = useState(() => {
    if (ENV_API_KEY) return ENV_API_KEY.trim();
    try {
      return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    } catch {
      return '';
    }
  });

  // Live OMDb API activates automatically whenever an API key is present
  const useDemoMode = !apiKey.trim();

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECENT);
      const parsed = saved ? JSON.parse(saved) : ['Inception', 'Batman', 'Interstellar', 'Dune'];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return ['Inception', 'Batman', 'Interstellar', 'Dune'];
    }
  });

  const [toasts, setToasts] = useState([]);

  // Persist favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch (err) {
      console.error('Failed to persist favorites:', err);
    }
  }, [favorites]);

  // Persist recent searches
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentSearches));
    } catch (err) {
      console.error('Failed to persist recent searches:', err);
    }
  }, [recentSearches]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const saveApiKey = useCallback(
    (nextKey) => {
      const cleaned = (nextKey || '').trim();
      setApiKeyState(cleaned);
      try {
        if (cleaned) {
          localStorage.setItem(STORAGE_KEYS.API_KEY, cleaned);
        } else {
          localStorage.removeItem(STORAGE_KEYS.API_KEY);
        }
      } catch {}
      notify(
        cleaned
          ? 'OMDb API key saved! Switched to Live OMDb API.'
          : 'API key cleared. Switched to Demo Mode.',
        'info'
      );
    },
    [notify]
  );

  const isFavorite = useCallback(
    (imdbID) => favorites.some((fav) => fav.imdbID === imdbID),
    [favorites]
  );

  const addFavorite = useCallback(
    (movie) => {
      if (!movie?.imdbID) return;
      const entry = {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Type: movie.Type || 'movie',
        Poster: movie.Poster || 'N/A',
        imdbRating: movie.imdbRating || null,
        Genre: movie.Genre || null,
        Runtime: movie.Runtime || null,
        addedAt: Date.now()
      };

      setFavorites((prev) => {
        if (prev.some((f) => f.imdbID === entry.imdbID)) return prev;
        return [entry, ...prev];
      });
      notify(`Added "${movie.Title}" to Favorites.`, 'success');

      // Quietly enrich rating/genre in background if missing
      if (!entry.imdbRating) {
        fetchMovieDetails({
          imdbID: entry.imdbID,
          apiKey,
          useDemo: !apiKey.trim()
        })
          .then((full) => {
            if (!full?.imdbID) return;
            setFavorites((prev) =>
              prev.map((f) =>
                f.imdbID === full.imdbID
                  ? {
                      ...f,
                      imdbRating: full.imdbRating || f.imdbRating,
                      Genre: full.Genre || f.Genre,
                      Runtime: full.Runtime || f.Runtime,
                      Poster: full.Poster && full.Poster !== 'N/A' ? full.Poster : f.Poster
                    }
                  : f
              )
            );
          })
          .catch(() => {
            // Non-blocking enrichment failure
          });
      }
    },
    [apiKey, notify]
  );

  const removeFavorite = useCallback(
    (imdbID) => {
      const existing = favorites.find((f) => f.imdbID === imdbID);
      setFavorites((prev) => prev.filter((f) => f.imdbID !== imdbID));
      if (existing) {
        notify(`Removed "${existing.Title}" from Favorites.`, 'danger');
      }
    },
    [favorites, notify]
  );

  const toggleFavorite = useCallback(
    (movie) => {
      if (!movie?.imdbID) return;
      if (favorites.some((f) => f.imdbID === movie.imdbID)) {
        removeFavorite(movie.imdbID);
      } else {
        addFavorite(movie);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    notify('Cleared all saved Favorites.', 'info');
  }, [notify]);

  const recordSearchTerm = useCallback((term) => {
    const cleaned = (term || '').trim();
    if (!cleaned || cleaned.length < 2) return;
    setRecentSearches((prev) => {
      const deduped = prev.filter((s) => s.toLowerCase() !== cleaned.toLowerCase());
      return [cleaned, ...deduped].slice(0, 8);
    });
  }, []);

  return (
    <MovieContext.Provider
      value={{
        apiKey,
        useDemoMode,
        hasEnvKey: Boolean(ENV_API_KEY),
        favorites,
        recentSearches,
        toasts,
        saveApiKey,
        isFavorite,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        clearFavorites,
        recordSearchTerm,
        notify,
        dismissToast
      }}
    >
      {children}
    </MovieContext.Provider>
  );
};

export const useMovies = () => {
  const ctx = useContext(MovieContext);
  if (!ctx) {
    throw new Error('useMovies must be used within a MovieProvider');
  }
  return ctx;
};
