import React, { useState } from 'react';
import { Key, ExternalLink, CheckCircle2, Eye, EyeOff, Sparkles, Trash2 } from 'lucide-react';
import { useMovies } from '../context/MovieContext';

export const ApiKeyPanel = () => {
  const { apiKey, useDemoMode, saveApiKey } = useMovies();
  const [draft, setDraft] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isOpen, setIsOpen] = useState(useDemoMode);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveApiKey(draft);
    if (draft.trim()) setIsOpen(false);
  };

  return (
    <div className={`api-key-banner ${useDemoMode ? 'demo-active' : 'live-active'}`}>
      <button
        type="button"
        className="api-key-summary-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <div className="api-key-summary-left">
          {useDemoMode ? (
            <Sparkles size={16} color="#fbbf24" />
          ) : (
            <CheckCircle2 size={16} color="#34d399" />
          )}
          <span>
            {useDemoMode
              ? 'Demo Catalog Active — Add your free OMDb API key to search all of IMDb live'
              : 'Live OMDb API Connected (omdbapi.com)'}
          </span>
        </div>
        <span className="api-key-toggle-hint">
          {isOpen ? 'Hide settings' : 'Configure API Key'}
        </span>
      </button>

      {isOpen && (
        <div className="api-key-body">
          <p className="api-key-help">
            Get a free OMDb API key in seconds at{' '}
            <a
              href="https://www.omdbapi.com/apikey.aspx"
              target="_blank"
              rel="noopener noreferrer"
              className="api-ext-link"
            >
              <span>omdbapi.com/apikey.aspx</span>
              <ExternalLink size={12} />
            </a>{' '}
            (or set <code>VITE_OMDB_API_KEY</code> in <code>.env</code>). Your key is stored only in this browser&apos;s <code>localStorage</code>.
          </p>

          <form onSubmit={handleSubmit} className="api-key-form">
            <div className="api-key-input-wrap">
              <Key size={15} color="var(--text-muted)" />
              <input
                type={showKey ? 'text' : 'password'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Paste your 8-character OMDb API key..."
                aria-label="OMDb API Key"
              />
              <button
                type="button"
                className="api-eye-btn"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-sm">
              <span>Save Key</span>
            </button>

            {apiKey && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDraft('');
                  saveApiKey('');
                }}
                title="Clear API key and switch back to Demo Mode"
              >
                <Trash2 size={14} />
                <span>Use Demo Mode</span>
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
