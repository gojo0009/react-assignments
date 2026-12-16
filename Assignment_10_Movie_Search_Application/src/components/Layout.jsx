import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ToastContainer } from './ToastContainer';

export const Layout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="app-layout">
      <Navbar
        isMobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="main-container">
        <Sidebar
          isMobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="content-wrapper">
          <Outlet />
        </main>
      </div>

      <ToastContainer />

      <footer className="app-footer">
        <span>
          <strong>CineFlow Pro</strong> &bull; Powered by OMDb API &bull; Movie Search, Ratings,
          Pagination &amp; Persistent Favorites
        </span>
      </footer>
    </div>
  );
};
