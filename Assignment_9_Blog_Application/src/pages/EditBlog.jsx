import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useBlogs } from '../context/BlogContext';
import { BlogForm } from '../components/BlogForm';
import { LoadingState, ApiErrorState } from '../components/StatusViews';

export const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getBlogById, editBlog } = useBlogs();

  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const fetchTarget = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await getBlogById(id);
      setBlog(data);
    } catch (err) {
      setLoadError(err.message || 'Unable to load blog post for editing.');
    } finally {
      setIsLoading(false);
    }
  }, [id, getBlogById]);

  useEffect(() => {
    fetchTarget();
  }, [fetchTarget]);

  const handleUpdate = async (formData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await editBlog(id, formData, blog?.createdAt);
      navigate(`/blogs/${updated.id}`);
    } catch (err) {
      setSubmitError(err.message || 'Failed to save changes to JSON Server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading blog post into editor..." />;
  }

  if (loadError || !blog) {
    return (
      <ApiErrorState
        title="Unable to Load Blog for Editing"
        message={loadError || 'Blog post not found.'}
        onRetry={fetchTarget}
      />
    );
  }

  return (
    <div className="editor-page-container">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Edit Blog Post</span>
            <span className="header-pill-badge">PUT /blogs/{id}</span>
          </h1>
          <p>Update text, images, or video attachments while keeping content within the 1,000-word limit.</p>
        </div>

        <Link to={`/blogs/${id}`} className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Article</span>
        </Link>
      </div>

      <BlogForm
        initialData={blog}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/blogs/${id}`)}
        isSubmitting={isSubmitting}
        apiError={submitError}
      />
    </div>
  );
};
