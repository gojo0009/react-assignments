import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  Video,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
  Scissors,
  Eye,
  PenLine,
  Heading2,
  List,
  Quote,
  Loader2,
  Save,
  Send,
  Sparkles
} from 'lucide-react';
import {
  MAX_BLOG_WORDS,
  getWordLimitStatus,
  truncateToMaxWords
} from '../utils/wordCount';
import {
  BLOG_CATEGORIES,
  isValidMediaUrl,
  readImageFileAsDataUrl
} from '../utils/media';
import { ArticleContent } from './ArticleContent';
import { MediaImage, MediaVideo } from './MediaRenderer';

const SAMPLE_VIDEO_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';
const SAMPLE_IMAGE_URL =
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80';

export const BlogForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  apiError = null
}) => {
  const isEdit = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title || '');
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [author, setAuthor] = useState(initialData?.author || 'Aniruddha Kar');
  const [category, setCategory] = useState(initialData?.category || 'Engineering');
  const [tagsInput, setTagsInput] = useState(
    Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : ''
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [media, setMedia] = useState(
    Array.isArray(initialData?.media) ? initialData.media : []
  );

  // Editor UI states
  const [editorTab, setEditorTab] = useState('write'); // 'write' | 'preview'
  const [newMediaType, setNewMediaType] = useState('image'); // 'image' | 'video'
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaCaption, setNewMediaCaption] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [coverError, setCoverError] = useState('');
  const [errors, setErrors] = useState({});

  const contentRef = useRef(null);
  const coverFileRef = useRef(null);
  const mediaFileRef = useRef(null);

  const wordStatus = getWordLimitStatus(content, MAX_BLOG_WORDS);

  const parsedTags = tagsInput
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 8);

  const insertSnippet = (snippet) => {
    const textarea = contentRef.current;
    if (!textarea) {
      setContent((prev) => `${prev}${prev ? '\n\n' : ''}${snippet}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const next = content.slice(0, start) + snippet + content.slice(end);
    setContent(next);
    setTimeout(() => {
      textarea.focus();
      const pos = start + snippet.length;
      textarea.setSelectionRange(pos, pos);
    }, 0);
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverError('');
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 2);
      setCoverImage(dataUrl);
    } catch (err) {
      setCoverError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleAttachmentImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaError('');
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 2);
      setNewMediaType('image');
      setNewMediaUrl(dataUrl);
    } catch (err) {
      setMediaError(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleAddMedia = () => {
    setMediaError('');
    const trimmedUrl = newMediaUrl.trim();
    if (!trimmedUrl) {
      setMediaError(
        newMediaType === 'image'
          ? 'Enter an image URL or upload an image file.'
          : 'Enter a YouTube, Vimeo, or direct MP4/WebM video URL.'
      );
      return;
    }
    if (!isValidMediaUrl(trimmedUrl)) {
      setMediaError('Enter a valid http:// or https:// media URL.');
      return;
    }

    const item = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: newMediaType,
      url: trimmedUrl,
      caption: newMediaCaption.trim()
    };

    setMedia((prev) => [...prev, item]);
    setNewMediaUrl('');
    setNewMediaCaption('');
  };

  const handleRemoveMedia = (id) => {
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const handleTrimToLimit = () => {
    setContent((prev) => truncateToMaxWords(prev, MAX_BLOG_WORDS));
    setErrors((prev) => ({ ...prev, content: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim() || title.trim().length < 4) {
      nextErrors.title = 'Enter a compelling blog title (at least 4 characters).';
    }
    if (!author.trim()) {
      nextErrors.author = 'Author name is required.';
    }
    if (coverImage.trim() && !isValidMediaUrl(coverImage.trim())) {
      nextErrors.coverImage = 'Cover image must be a valid http(s) URL or uploaded image.';
    }
    if (wordStatus.count === 0) {
      nextErrors.content = 'Blog content cannot be empty.';
    } else if (wordStatus.isOverLimit) {
      nextErrors.content = `Content exceeds the ${MAX_BLOG_WORDS}-word maximum limit by ${wordStatus.overBy} words. Please shorten your post before publishing.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      title: title.trim(),
      excerpt: excerpt.trim(),
      author: author.trim(),
      category,
      tags: parsedTags,
      coverImage: coverImage.trim(),
      content: content.trim(),
      media
    });
  };

  return (
    <form onSubmit={handleSubmit} className="blog-editor-form" noValidate>
      {apiError && (
        <div className="form-api-error" role="alert">
          <AlertTriangle size={18} />
          <div>
            <strong>API Error:</strong> {apiError}
          </div>
        </div>
      )}

      {/* Metadata Card */}
      <div className="editor-section-card">
        <h2 className="editor-section-title">1. Post Metadata &amp; Cover Image</h2>

        <div className="form-grid">
          <div className="form-group col-span-2">
            <label htmlFor="blog-title" className="form-label">
              Blog Title *
            </label>
            <input
              id="blog-title"
              type="text"
              className={`form-control ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g., Building Scalable React CRUD Apps with JSON Server"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="blog-author" className="form-label">
              Author Name *
            </label>
            <input
              id="blog-author"
              type="text"
              className={`form-control ${errors.author ? 'input-error' : ''}`}
              placeholder="Your name"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                if (errors.author) setErrors((prev) => ({ ...prev, author: '' }));
              }}
            />
            {errors.author && <span className="form-error">{errors.author}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="blog-category" className="form-label">
              Category
            </label>
            <select
              id="blog-category"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group col-span-2">
            <label htmlFor="blog-excerpt" className="form-label">
              Short Summary / Excerpt (Optional)
            </label>
            <input
              id="blog-excerpt"
              type="text"
              className="form-control"
              placeholder="One-line summary displayed on blog feed cards (auto-generated if left blank)"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          <div className="form-group col-span-2">
            <label htmlFor="blog-tags" className="form-label">
              Tags (comma-separated)
            </label>
            <input
              id="blog-tags"
              type="text"
              className="form-control"
              placeholder="React, CRUD, JSON Server, Web Development"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            {parsedTags.length > 0 && (
              <div className="blog-tags-row" style={{ marginTop: '0.35rem' }}>
                {parsedTags.map((tag) => (
                  <span key={tag} className="blog-tag-chip">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Cover Image Input + Upload */}
          <div className="form-group col-span-2">
            <label htmlFor="blog-cover" className="form-label">
              Cover Banner Image (URL or Upload ≤ 2 MB)
            </label>
            <div className="media-input-row">
              <input
                id="blog-cover"
                type="url"
                className={`form-control ${errors.coverImage || coverError ? 'input-error' : ''}`}
                placeholder="https://images.unsplash.com/..."
                value={coverImage.startsWith('data:') ? '(Uploaded local image attached)' : coverImage}
                onChange={(e) => {
                  setCoverImage(e.target.value);
                  setCoverError('');
                  if (errors.coverImage) setErrors((prev) => ({ ...prev, coverImage: '' }));
                }}
              />
              <input
                ref={coverFileRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => coverFileRef.current?.click()}
              >
                <Upload size={14} />
                <span>Upload</span>
              </button>
              {coverImage && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setCoverImage('')}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {(errors.coverImage || coverError) && (
              <span className="form-error">{errors.coverImage || coverError}</span>
            )}
            {coverImage && isValidMediaUrl(coverImage) && (
              <div className="cover-preview-strip">
                <img src={coverImage} alt="Cover preview" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blog Content Card with Strict 1000-Word Limit Enforcement */}
      <div className="editor-section-card">
        <div className="editor-content-header">
          <div>
            <h2 className="editor-section-title" style={{ marginBottom: '0.15rem' }}>
              2. Article Content (Max {MAX_BLOG_WORDS.toLocaleString()} Words) *
            </h2>
            <p className="editor-helper-text">
              Supports <code>## Headings</code>, <code>- Bullet items</code>, and <code>&gt; Quotes</code>.
            </p>
          </div>

          <div className="segmented-toggle" role="tablist" aria-label="Editor view mode">
            <button
              type="button"
              role="tab"
              aria-selected={editorTab === 'write'}
              className={`seg-btn ${editorTab === 'write' ? 'active' : ''}`}
              onClick={() => setEditorTab('write')}
            >
              <PenLine size={13} />
              <span>Write</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={editorTab === 'preview'}
              className={`seg-btn ${editorTab === 'preview' ? 'active' : ''}`}
              onClick={() => setEditorTab('preview')}
            >
              <Eye size={13} />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {/* Live 1,000-Word Limit Progress Bar & Counter */}
        <div className={`word-meter-box level-${wordStatus.level}`}>
          <div className="word-meter-top">
            <div className="word-meter-count">
              <strong>{wordStatus.count.toLocaleString()}</strong> / {MAX_BLOG_WORDS.toLocaleString()} words
              <span className="word-meter-dot">&bull;</span>
              <span>~{wordStatus.readTimeMinutes} min read</span>
            </div>

            <div className="word-meter-status">
              {wordStatus.isOverLimit ? (
                <span className="word-status-err">
                  <AlertTriangle size={14} />
                  <span>Over limit by {wordStatus.overBy.toLocaleString()} words</span>
                </span>
              ) : (
                <span>{wordStatus.remaining.toLocaleString()} words remaining</span>
              )}
            </div>
          </div>

          <div className="word-meter-track">
            <div
              className="word-meter-fill"
              style={{ width: `${wordStatus.percentage}%` }}
            />
          </div>

          {wordStatus.isOverLimit && (
            <div className="word-limit-warning-row">
              <span>
                Posts cannot exceed 1,000 words. Shorten your text or auto-trim to exactly 1,000 words.
              </span>
              <button
                type="button"
                onClick={handleTrimToLimit}
                className="btn btn-danger btn-sm"
              >
                <Scissors size={13} />
                <span>Trim to 1,000 Words</span>
              </button>
            </div>
          )}
        </div>

        {editorTab === 'write' ? (
          <>
            <div className="editor-toolbar">
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => insertSnippet('\n\n## Section Heading\n')}
                title="Insert section heading"
              >
                <Heading2 size={14} />
                <span>Heading</span>
              </button>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => insertSnippet('\n- First key point\n- Second key point\n')}
                title="Insert bullet list"
              >
                <List size={14} />
                <span>Bullets</span>
              </button>
              <button
                type="button"
                className="toolbar-btn"
                onClick={() => insertSnippet('\n\n> Highlighted key takeaway quote.\n')}
                title="Insert blockquote"
              >
                <Quote size={14} />
                <span>Quote</span>
              </button>
            </div>

            <textarea
              ref={contentRef}
              id="blog-content"
              className={`form-control content-textarea ${
                errors.content || wordStatus.isOverLimit ? 'input-error' : ''
              }`}
              placeholder="Write your article here... (Maximum 1,000 words enforced in real time)"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: '' }));
              }}
            />
          </>
        ) : (
          <div className="editor-preview-pane">
            {content.trim() ? (
              <ArticleContent content={content} />
            ) : (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Nothing to preview yet. Switch to Write to compose your blog content.
              </p>
            )}
          </div>
        )}

        {errors.content && <span className="form-error">{errors.content}</span>}
      </div>

      {/* Media Attachments Builder (Images & Videos) */}
      <div className="editor-section-card">
        <div className="editor-content-header">
          <div>
            <h2 className="editor-section-title" style={{ marginBottom: '0.15rem' }}>
              3. Embedded Images &amp; Videos ({media.length})
            </h2>
            <p className="editor-helper-text">
              Attach high-resolution images (URL or upload) and videos (YouTube, Vimeo, or direct MP4/WebM).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="toolbar-btn"
              onClick={() => {
                setNewMediaType('image');
                setNewMediaUrl(SAMPLE_IMAGE_URL);
                setNewMediaCaption('Sample editorial illustration');
                setMediaError('');
              }}
            >
              <Sparkles size={13} color="#a5b4fc" />
              <span>Demo Image</span>
            </button>
            <button
              type="button"
              className="toolbar-btn"
              onClick={() => {
                setNewMediaType('video');
                setNewMediaUrl(SAMPLE_VIDEO_URL);
                setNewMediaCaption('Sample HTML5 video clip');
                setMediaError('');
              }}
            >
              <Sparkles size={13} color="#7dd3fc" />
              <span>Demo Video</span>
            </button>
          </div>
        </div>

        {/* Add New Attachment Controls */}
        <div className="media-builder-box">
          <div className="media-type-tabs">
            <button
              type="button"
              className={`media-type-btn ${newMediaType === 'image' ? 'active' : ''}`}
              onClick={() => {
                setNewMediaType('image');
                setMediaError('');
              }}
            >
              <ImageIcon size={15} />
              <span>Add Image</span>
            </button>
            <button
              type="button"
              className={`media-type-btn ${newMediaType === 'video' ? 'active' : ''}`}
              onClick={() => {
                setNewMediaType('video');
                setMediaError('');
              }}
            >
              <Video size={15} />
              <span>Add Video</span>
            </button>
          </div>

          <div className="form-grid" style={{ gap: '0.85rem' }}>
            <div className="form-group col-span-2">
              <div className="media-input-row">
                <input
                  type="url"
                  className="form-control"
                  placeholder={
                    newMediaType === 'image'
                      ? 'Paste image URL (https://...) or upload a local file'
                      : 'Paste YouTube, Vimeo, or direct .mp4 / .webm video URL'
                  }
                  value={
                    newMediaUrl.startsWith('data:') ? '(Local image ready to attach)' : newMediaUrl
                  }
                  onChange={(e) => {
                    setNewMediaUrl(e.target.value);
                    setMediaError('');
                  }}
                />
                {newMediaType === 'image' && (
                  <>
                    <input
                      ref={mediaFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAttachmentImageUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => mediaFileRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>Upload</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="form-group">
              <input
                type="text"
                className="form-control"
                placeholder="Caption (optional)"
                value={newMediaCaption}
                onChange={(e) => setNewMediaCaption(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                onClick={handleAddMedia}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <Plus size={15} />
                <span>Attach {newMediaType === 'image' ? 'Image' : 'Video'}</span>
              </button>
            </div>
          </div>

          {mediaError && <span className="form-error">{mediaError}</span>}
        </div>

        {/* Attached Media Preview List */}
        {media.length > 0 && (
          <div className="attached-media-grid">
            {media.map((item) => (
              <div key={item.id} className="attached-media-card">
                <div className="attached-media-top">
                  <span className={`media-mini-pill ${item.type === 'video' ? 'video' : ''}`}>
                    {item.type === 'video' ? <Video size={12} /> : <ImageIcon size={12} />}
                    <span>{item.type === 'video' ? 'Video' : 'Image'}</span>
                  </span>
                  <button
                    type="button"
                    className="icon-action-btn danger"
                    onClick={() => handleRemoveMedia(item.id)}
                    title="Remove attachment"
                    aria-label="Remove media attachment"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {item.type === 'image' ? (
                  <MediaImage url={item.url} caption={item.caption} />
                ) : (
                  <MediaVideo url={item.url} caption={item.caption} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Submit Footer */}
      <div className="editor-submit-bar">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || wordStatus.isOverLimit}
          title={
            wordStatus.isOverLimit
              ? 'Reduce content to 1,000 words or fewer before saving'
              : undefined
          }
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="spin-icon" />
              <span>{isEdit ? 'Saving Changes...' : 'Publishing...'}</span>
            </>
          ) : isEdit ? (
            <>
              <Save size={16} />
              <span>Update Blog Post</span>
            </>
          ) : (
            <>
              <Send size={16} />
              <span>Publish Blog Post</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
