import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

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
      <footer className="app-footer">
        <span>
          <strong>AttendFlow Pro</strong> &bull; Student Attendance Management System &bull; Redux Toolkit, Memoized Selectors, Custom Middleware &amp; CSV Export
        </span>
      </footer>
    </div>
  );
};
