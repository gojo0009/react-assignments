import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  User,
  Clock,
  Image as ImageIcon,
  Video,
  Eye,
  Pencil,
  Trash2,
  BookOpen
} from 'lucide-react';
import { getCategoryStyle, formatBlogDate } from '../utils/media';
import { countWords, estimateReadTime } from '../utils/wordCount';

export const BlogCard = ({ blog, viewMode = 'grid', onDeleteClick }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const catStyle = getCategoryStyle(blog.category);
  const words = blog.wordCount || countWords(blog.content);
  const readTime = estimateReadTime(words);

  const mediaList = Array.isArray(blog.media) ? blog.media : [];
  const imageCount = mediaList.filter((m) => m.type === 'image').length;
  const videoCount = mediaList.filter((m) => m.type === 'video').length;

  const hasValidCover = Boolean(blog.coverImage) && !imgFailed;

  return (
    <article className={`blog-card ${viewMode === 'list' ? 'blog-card-list' : ''}`}>
      {/* Cover Thumbnail */}
      <Link to={`/blogs/${blog.id}`} className="blog-card-cover-link">
        <div className="blog-card-cover">
          {hasValidCover ? (
            <img
              src={blog.coverImage}
              alt={blog.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="blog-cover-placeholder"
              style={{
                background: `linear-gradient(135deg, rgba(${catStyle.rgb}, 0.35), rgba(15, 23, 42, 0.95))`
              }}
            >
              <BookOpen size={30} color={catStyle.color} />
              <span>{blog.category || 'Article'}</span>
            </div>
          )}

          {/* Top-Left Category Pill */}
          <span
            className="blog-cover-cat-pill"
            style={{
              background: `rgba(11, 15, 25, 0.82)`,
              color: catStyle.color,
              borderColor: `rgba(${catStyle.rgb}, 0.5)`
            }}
          >
            {blog.category || 'General'}
          </span>

          {/* Bottom-Right Media Badges */}
          {(imageCount > 0 || videoCount > 0) && (
            <div className="blog-cover-media-badges">
              {imageCount > 0 && (
                <span className="media-mini-pill">
                  <ImageIcon size={11} />
                  <span>{imageCount}</span>
                </span>
              )}
              {videoCount > 0 && (
                <span className="media-mini-pill video">
                  <Video size={11} />
                  <span>{videoCount}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span className="blog-meta-item">
            <User size={13} />
            <span>{blog.author || 'Anonymous'}</span>
          </span>
          <span className="blog-meta-item">
            <Calendar size={13} />
            <span>{formatBlogDate(blog.createdAt)}</span>
          </span>
          <span className="blog-meta-item">
            <Clock size={13} />
            <span>
              {readTime} min &bull; {words} words
            </span>
          </span>
        </div>

        <Link to={`/blogs/${blog.id}`} className="blog-card-title-link">
          <h3 className="blog-card-title">{blog.title}</h3>
        </Link>

        <p className="blog-card-excerpt">
          {blog.excerpt || (blog.content || '').slice(0, 150) + '...'}
        </p>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="blog-tags-row">
            {blog.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="blog-tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="blog-card-actions">
          <Link to={`/blogs/${blog.id}`} className="btn btn-primary btn-sm">
            <Eye size={14} />
            <span>Read Post</span>
          </Link>

          <div className="blog-card-icon-actions">
            <Link
              to={`/edit/${blog.id}`}
              className="icon-action-btn"
              title="Edit blog post"
              aria-label={`Edit ${blog.title}`}
            >
              <Pencil size={14} />
            </Link>
            <button
              type="button"
              onClick={() => onDeleteClick(blog)}
              className="icon-action-btn danger"
              title="Delete blog post"
              aria-label={`Delete ${blog.title}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
