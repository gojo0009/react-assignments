import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Pencil,
  Trash2,
  FileText,
  Image as ImageIcon,
  Video,
  X
} from 'lucide-react';
import { useBlogs } from '../context/BlogContext';
import { getCategoryStyle, formatBlogDate } from '../utils/media';
import { countWords, estimateReadTime, MAX_BLOG_WORDS } from '../utils/wordCount';
import { ArticleContent } from '../components/ArticleContent';
import { MediaImage, MediaVideo } from '../components/MediaRenderer';
import { LoadingState, ApiErrorState } from '../components/StatusViews';
import { Modal } from '../components/Modal';

export const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getBlogById, removeBlog, notify } = useBlogs();

  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  const fetchSingle = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBlogById(id);
      setBlog(data);
    } catch (err) {
      setError(err.message || 'Failed to load blog post.');
    } finally {
      setIsLoading(false);
    }
  }, [id, getBlogById]);

  useEffect(() => {
    fetchSingle();
  }, [fetchSingle]);

  const handleConfirmDelete = async () => {
    if (!blog) return;
    setIsDeleting(true);
    try {
      await removeBlog(blog.id);
      setDeleteOpen(false);
      navigate('/blogs', { replace: true });
    } catch (err) {
      notify(err.message || 'Failed to delete blog post.', 'danger');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading full blog article from JSON Server..." />;
  }

  if (error || !blog) {
    return (
      <ApiErrorState
        title="Could Not Load Blog Post"
        message={error || 'The requested blog post is unavailable.'}
        onRetry={fetchSingle}
      />
    );
  }

  const catStyle = getCategoryStyle(blog.category);
  const words = blog.wordCount || countWords(blog.content);
  const readTime = estimateReadTime(words);
  const mediaList = Array.isArray(blog.media) ? blog.media : [];
  const images = mediaList.filter((m) => m.type === 'image');
  const videos = mediaList.filter((m) => m.type === 'video');

  return (
    <div className="detail-container">
      {/* Top Action Bar */}
      <div className="detail-top-bar">
        <Link to="/blogs" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} />
          <span>Back to All Blogs</span>
        </Link>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to={`/edit/${blog.id}`} className="btn btn-secondary btn-sm">
            <Pencil size={14} />
            <span>Edit Post</span>
          </Link>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="btn btn-danger btn-sm"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Article Shell */}
      <article className="article-card">
        {/* Category & Word Count Header */}
        <div className="article-badges-row">
          <span
            className="article-cat-pill"
            style={{
              background: `rgba(${catStyle.rgb}, 0.16)`,
              color: catStyle.color,
              borderColor: `rgba(${catStyle.rgb}, 0.35)`
            }}
          >
            {blog.category || 'General'}
          </span>

          <span className="article-word-pill">
            <FileText size={13} />
            <span>
              {words.toLocaleString()} / {MAX_BLOG_WORDS.toLocaleString()} words
            </span>
          </span>
        </div>

        <h1 className="article-title">{blog.title}</h1>
        {blog.excerpt && <p className="article-excerpt">{blog.excerpt}</p>}

        {/* Metadata Strip */}
        <div className="article-meta-bar">
          <span className="article-meta-chip">
            <User size={15} color="#a5b4fc" />
            <strong>{blog.author || 'Anonymous'}</strong>
          </span>
          <span className="article-meta-chip">
            <Calendar size={14} />
            <span>Published {formatBlogDate(blog.createdAt)}</span>
          </span>
          {blog.updatedAt && blog.updatedAt !== blog.createdAt && (
            <span className="article-meta-chip">
              <span>Updated {formatBlogDate(blog.updatedAt)}</span>
            </span>
          )}
          <span className="article-meta-chip">
            <Clock size={14} />
            <span>{readTime} min read</span>
          </span>
        </div>

        {/* Cover Image */}
        {blog.coverImage && (
          <div className="article-cover-wrap">
            <MediaImage
              url={blog.coverImage}
              alt={blog.title}
              onZoom={(img) => setLightboxImage(img)}
            />
          </div>
        )}

        {/* Main Formatted Text Content */}
        <div className="article-body-wrap">
          <ArticleContent content={blog.content} />
        </div>

        {/* Embedded Images Section */}
        {images.length > 0 && (
          <section className="article-media-section">
            <h3 className="article-media-heading">
              <ImageIcon size={17} color="#a5b4fc" />
              <span>Attached Images ({images.length})</span>
            </h3>
            <div className={`article-images-grid ${images.length === 1 ? 'single' : ''}`}>
              {images.map((img) => (
                <MediaImage
                  key={img.id}
                  url={img.url}
                  caption={img.caption}
                  onZoom={(selected) => setLightboxImage(selected)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Embedded Videos Section */}
        {videos.length > 0 && (
          <section className="article-media-section">
            <h3 className="article-media-heading">
              <Video size={17} color="#38bdf8" />
              <span>Embedded Videos ({videos.length})</span>
            </h3>
            <div className="article-videos-stack">
              {videos.map((vid) => (
                <MediaVideo key={vid.id} url={vid.url} caption={vid.caption} />
              ))}
            </div>
          </section>
        )}

        {/* Tags Footer */}
        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="article-tags-footer">
            {blog.tags.map((tag) => (
              <Link
                key={tag}
                to={`/blogs?q=${encodeURIComponent(tag)}`}
                className="blog-tag-chip clickable"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </article>

      {/* Lightbox Image Modal */}
      {lightboxImage && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged image preview"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
            >
              <X size={20} />
            </button>
            <img src={lightboxImage.url} alt={lightboxImage.caption || 'Full view'} />
            {lightboxImage.caption && <p className="lightbox-caption">{lightboxImage.caption}</p>}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteOpen}
        onClose={() => !isDeleting && setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        isSubmitting={isDeleting}
        title="Delete This Blog Post?"
        message={`Deleting "${blog.title}" will permanently remove it from db.json via DELETE /blogs/${blog.id}.`}
        confirmText="Delete Permanently"
        isDanger
      />
    </div>
  );
};
