export const BLOG_CATEGORIES = [
  { name: 'Engineering', color: '#6366f1', rgb: '99, 102, 241' },
  { name: 'Design', color: '#ec4899', rgb: '236, 72, 153' },
  { name: 'Tutorials', color: '#06b6d4', rgb: '6, 182, 212' },
  { name: 'Architecture', color: '#8b5cf6', rgb: '139, 92, 246' },
  { name: 'Productivity', color: '#10b981', rgb: '16, 185, 129' },
  { name: 'Lifestyle', color: '#f59e0b', rgb: '245, 158, 11' }
];

export const getCategoryStyle = (categoryName) => {
  return (
    BLOG_CATEGORIES.find((c) => c.name === categoryName) || {
      name: categoryName || 'General',
      color: '#94a3b8',
      rgb: '148, 163, 184'
    }
  );
};

export const formatBlogDate = (isoString) => {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const isValidMediaUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (/^data:(image|video)\//i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Normalizes YouTube, Vimeo, or direct HTML5 video URLs into a renderable descriptor.
 */
export const parseVideoSource = (rawUrl) => {
  const url = (rawUrl || '').trim();
  if (!url) return null;

  // YouTube formats: watch?v=, youtu.be/, embed/, shorts/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'iframe',
      provider: 'YouTube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      originalUrl: url
    };
  }

  // Vimeo formats: vimeo.com/123456 or player.vimeo.com/video/123456
  const vimeoMatch = url.match(/(?:vimeo\.com\/(?:video\/)?)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'iframe',
      provider: 'Vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl: url
    };
  }

  // Direct HTML5 video (mp4, webm, ogg, data URI, or other media stream)
  return {
    kind: 'html5',
    provider: 'HTML5 Video',
    src: url,
    originalUrl: url
  };
};

/**
 * Reads a user-selected image file into a Base64 data URL with size validation
 * so db.json stays compact and fast.
 */
export const readImageFileAsDataUrl = (file, maxSizeMB = 2) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, GIF).'));
      return;
    }
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      reject(new Error(`Image size exceeds ${maxSizeMB} MB limit. Please pick a smaller file or use an image URL.`));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
};
