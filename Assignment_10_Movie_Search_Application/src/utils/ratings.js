/**
 * Normalizes OMDb Ratings array, imdbRating, imdbVotes, and Metascore
 * into uniform visual gauge items for the Movie Details Ratings Panel.
 */
export const normalizeRatings = (movie) => {
  if (!movie) return [];

  const items = [];
  const rawRatings = Array.isArray(movie.Ratings) ? movie.Ratings : [];

  const findSource = (pattern) =>
    rawRatings.find((r) => pattern.test(r?.Source || ''))?.Value || null;

  // 1. IMDb Rating
  const imdbVal =
    movie.imdbRating && movie.imdbRating !== 'N/A'
      ? `${movie.imdbRating}/10`
      : findSource(/internet movie database|imdb/i);

  if (imdbVal && imdbVal !== 'N/A') {
    const score = parseFloat(imdbVal.split('/')[0]);
    const pct = Number.isFinite(score) ? Math.min(100, Math.round(score * 10)) : 0;
    items.push({
      id: 'imdb',
      source: 'IMDb',
      value: imdbVal,
      percent: pct,
      color: '#f59e0b',
      rgb: '245, 158, 11',
      extra:
        movie.imdbVotes && movie.imdbVotes !== 'N/A'
          ? `${movie.imdbVotes} votes`
          : 'User score'
    });
  }

  // 2. Rotten Tomatoes
  const rtVal = findSource(/rotten tomatoes/i);
  if (rtVal && rtVal !== 'N/A') {
    const pct = Math.min(100, Math.max(0, parseInt(rtVal, 10) || 0));
    const isFresh = pct >= 60;
    items.push({
      id: 'rt',
      source: 'Rotten Tomatoes',
      value: rtVal,
      percent: pct,
      color: isFresh ? '#ef4444' : '#84cc16',
      rgb: isFresh ? '239, 68, 68' : '132, 204, 22',
      extra: isFresh ? 'Certified Fresh / Positive' : 'Rotten / Mixed'
    });
  }

  // 3. Metacritic
  const metaRaw =
    movie.Metascore && movie.Metascore !== 'N/A'
      ? `${movie.Metascore}/100`
      : findSource(/metacritic/i);

  if (metaRaw && metaRaw !== 'N/A') {
    const num = parseInt(metaRaw.split('/')[0], 10) || 0;
    const pct = Math.min(100, Math.max(0, num));
    const color = num >= 61 ? '#10b981' : num >= 40 ? '#f59e0b' : '#f43f5e';
    const rgb = num >= 61 ? '16, 185, 129' : num >= 40 ? '245, 158, 11' : '244, 63, 94';
    items.push({
      id: 'metacritic',
      source: 'Metacritic',
      value: metaRaw,
      percent: pct,
      color,
      rgb,
      extra: num >= 61 ? 'Generally Favorable' : num >= 40 ? 'Mixed Reviews' : 'Unfavorable'
    });
  }

  return items;
};

export const isAvailable = (value) => {
  return Boolean(value) && String(value).trim() !== '' && String(value).trim() !== 'N/A';
};
