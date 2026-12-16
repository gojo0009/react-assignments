export const MAX_BLOG_WORDS = 1000;

/**
 * Counts words accurately by splitting trimmed text on whitespace.
 */
export const countWords = (text) => {
  if (!text || typeof text !== 'string') return 0;
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
};

/**
 * Trims text down to the maximum allowed word limit while keeping
 * existing paragraph structure as intact as possible.
 */
export const truncateToMaxWords = (text, max = MAX_BLOG_WORDS) => {
  if (!text || typeof text !== 'string') return '';
  let seen = 0;
  // Match tokens (non-whitespace words) and whitespace runs in sequence
  const tokens = text.match(/(\S+|\s+)/g) || [];
  let result = '';

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      if (seen > 0 && seen < max) {
        result += token;
      }
    } else {
      if (seen >= max) break;
      result += token;
      seen += 1;
    }
  }

  return result.trimEnd();
};

/**
 * Estimates reading time in minutes (average 200 words/min).
 */
export const estimateReadTime = (wordCount) => {
  return Math.max(1, Math.ceil((Number(wordCount) || 0) / 200));
};

/**
 * Returns rich status metadata for live progress bars and validation states.
 */
export const getWordLimitStatus = (textOrCount, max = MAX_BLOG_WORDS) => {
  const count = typeof textOrCount === 'number' ? textOrCount : countWords(textOrCount);
  const remaining = max - count;
  const percentage = Math.min(100, Math.round((count / max) * 100));
  const isOverLimit = count > max;
  const isNearLimit = !isOverLimit && count >= Math.floor(max * 0.85);
  const level = isOverLimit ? 'error' : isNearLimit ? 'warn' : 'ok';

  return {
    count,
    max,
    remaining,
    overBy: isOverLimit ? count - max : 0,
    percentage,
    isOverLimit,
    isNearLimit,
    level,
    readTimeMinutes: estimateReadTime(count)
  };
};
