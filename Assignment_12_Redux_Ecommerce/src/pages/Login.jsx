import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, LogIn, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import {
  loginUserAsync,
  selectAuth,
  clearAuthError,
  DEMO_ACCOUNTS
} from '../store/slices/authSlice';

export const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/shop';

  const { isAuthenticated, status, error } = useSelector(selectAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectPath]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUserAsync({ email, password }));
  };

  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    dispatch(clearAuthError());
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <ShieldCheck size={26} />
          </div>
          <h1 className="auth-title">Sign In to StoreFlow Pro</h1>
          <p className="auth-subtitle">
            Simulated Redux Toolkit authentication guarding Checkout &amp; Order History routes.
          </p>
        </div>

        {/* 1-Click Demo Credentials */}
        <div className="demo-creds-box">
          <div className="demo-creds-title">
            <Sparkles size={13} color="#a78bfa" />
            <span>1-Click Demo Accounts</span>
          </div>
          <div className="demo-creds-btns">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                className="demo-fill-btn"
                onClick={() => fillDemo(acc)}
              >
                <strong>{acc.role}</strong> ({acc.email})
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="auth-error-banner" role="alert">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              className="form-control"
              placeholder="shopper@storeflow.dev"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) dispatch(clearAuthError());
              }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) dispatch(clearAuthError());
              }}
            />
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={16} className="spin-icon" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <LogIn size={16} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
