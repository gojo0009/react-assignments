import React, { useState, useEffect } from 'react';
import { Film } from 'lucide-react';

export const MoviePoster = ({ src, title = 'Untitled', year = '', className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const hasValidPoster = Boolean(src) && src !== 'N/A' && !failed;

  if (!hasValidPoster) {
    return (
      <div className={`poster-fallback ${className}`} role="img" aria-label={`${title} poster unavailable`}>
        <div className="poster-fallback-icon">
          <Film size={32} />
        </div>
        <div className="poster-fallback-title">{title}</div>
        {year && <div className="poster-fallback-year">{year}</div>}
        <span className="poster-fallback-tag">No Poster Available</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${title} poster`}
      className={`poster-img ${className}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};
