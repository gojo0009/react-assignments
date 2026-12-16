import React, { useState } from 'react';
import { ImageOff, VideoOff, PlayCircle, Maximize2, ExternalLink } from 'lucide-react';
import { parseVideoSource } from '../utils/media';

export const MediaImage = ({ url, caption = '', alt = 'Blog image', onZoom = null }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !url) {
    return (
      <figure className="media-figure">
        <div className="media-fallback">
          <ImageOff size={26} />
          <span>Unable to load image</span>
          {url && <code className="media-fallback-url">{url.slice(0, 70)}</code>}
        </div>
        {caption && <figcaption className="media-caption">{caption}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className="media-figure">
      <div className="media-image-frame">
        <img
          src={url}
          alt={caption || alt}
          className="media-image"
          loading="lazy"
          onError={() => setFailed(true)}
        />
        {onZoom && (
          <button
            type="button"
            className="media-zoom-btn"
            onClick={() => onZoom({ url, caption })}
            title="View full-size image"
            aria-label="View full-size image"
          >
            <Maximize2 size={15} />
          </button>
        )}
      </div>
      {caption && <figcaption className="media-caption">{caption}</figcaption>}
    </figure>
  );
};

export const MediaVideo = ({ url, caption = '' }) => {
  const [videoFailed, setVideoFailed] = useState(false);
  const parsed = parseVideoSource(url);

  if (!parsed) return null;

  return (
    <figure className="media-figure">
      <div className="media-video-badge-row">
        <span className="media-provider-badge">
          <PlayCircle size={13} />
          <span>{parsed.provider}</span>
        </span>
        {parsed.originalUrl && !parsed.originalUrl.startsWith('data:') && (
          <a
            href={parsed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="media-ext-link"
          >
            <span>Open source</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>

      {parsed.kind === 'iframe' ? (
        <div className="media-video-aspect">
          <iframe
            src={parsed.embedUrl}
            title={caption || 'Embedded blog video'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="media-iframe"
          />
        </div>
      ) : videoFailed ? (
        <div className="media-fallback">
          <VideoOff size={26} />
          <span>Video stream could not be played directly in the browser.</span>
          <code className="media-fallback-url">{parsed.src.slice(0, 70)}</code>
        </div>
      ) : (
        <div className="media-video-aspect">
          <video
            src={parsed.src}
            controls
            preload="metadata"
            className="media-html5-video"
            onError={() => setVideoFailed(true)}
          >
            Your browser does not support HTML5 video playback.
          </video>
        </div>
      )}

      {caption && <figcaption className="media-caption">{caption}</figcaption>}
    </figure>
  );
};
