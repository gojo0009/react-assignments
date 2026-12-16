import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from '../store/slices/productsSlice';
import { selectProductsStatus } from '../store/selectors/productSelectors';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const Layout = () => {
  const dispatch = useDispatch();
  const status = useSelector(selectProductsStatus);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Trigger initial Fake Store API fetch once when store initializes
  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
      dispatch(fetchCategories());
    }
  }, [dispatch, status]);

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
          <strong>StoreFlow Pro</strong> &bull; Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `createSelector`, Custom Middleware) &bull; Fake Store API
        </span>
      </footer>
    </div>
  );
};
