import React from 'react';
import { Star, Award, Gauge } from 'lucide-react';
import { normalizeRatings } from '../utils/ratings';

export const RatingsPanel = ({ movie }) => {
  const ratings = normalizeRatings(movie);

  if (ratings.length === 0) {
    return (
      <div className="ratings-empty">
        <Star size={18} color="var(--text-muted)" />
        <span>No critic or user ratings available from OMDb for this title yet.</span>
      </div>
    );
  }

  return (
    <div className="ratings-grid">
      {ratings.map((item) => {
        const Icon =
          item.id === 'imdb' ? Star : item.id === 'rt' ? Award : Gauge;

        return (
          <div
            key={item.id}
            className="rating-card"
            style={{
              '--rating-color': item.color,
              '--rating-rgb': item.rgb
            }}
          >
            <div className="rating-card-top">
              <div className="rating-source-wrap">
                <div className="rating-icon-badge">
                  <Icon size={16} />
                </div>
                <span className="rating-source-name">{item.source}</span>
              </div>
              <strong className="rating-score-value">{item.value}</strong>
            </div>

            <div className="rating-bar-track">
              <div
                className="rating-bar-fill"
                style={{ width: `${item.percent}%` }}
              />
            </div>

            <div className="rating-extra-label">{item.extra}</div>
          </div>
        );
      })}
    </div>
  );
};
