import React from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
const Router = import.meta.env.VITE_USE_HASH_ROUTER === 'true' ? HashRouter : BrowserRouter;
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';

import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { MarkAttendance } from './pages/MarkAttendance';
import { Reports } from './pages/Reports';

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="mark-attendance" element={<MarkAttendance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}
