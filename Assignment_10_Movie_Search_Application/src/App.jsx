import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MovieProvider } from './context/MovieContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';

// Pages
import { MovieSearch } from './pages/MovieSearch';
import { MovieDetails } from './pages/MovieDetails';
import { Favorites } from './pages/Favorites';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <ErrorBoundary>
      <MovieProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/search" replace />} />
              <Route path="search" element={<MovieSearch />} />
              <Route path="movie/:imdbID" element={<MovieDetails />} />
              <Route path="favorites" element={<Favorites />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MovieProvider>
    </ErrorBoundary>
  );
}
