import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useBlogs } from '../context/BlogContext';
import { BlogForm } from '../components/BlogForm';

export const CreateBlog = () => {
  const { addBlog } = useBlogs();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handlePublish = async (formData) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const created = await addBlog(formData);
      navigate(`/blogs/${created.id}`);
    } catch (err) {
      setApiError(err.message || 'Failed to publish blog post to JSON Server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="editor-page-container">
      <div className="page-header">
        <div className="page-title-group">
          <h1>
            <span>Write New Blog Post</span>
            <span className="header-pill-badge">POST /blogs</span>
          </h1>
          <p>
            Compose text (up to 1,000 words), attach images or videos, and publish directly to JSON Server.
          </p>
        </div>

        <Link to="/blogs" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Feed</span>
        </Link>
      </div>

      <BlogForm
        onSubmit={handlePublish}
        onCancel={() => navigate('/blogs')}
        isSubmitting={isSubmitting}
        apiError={apiError}
      />
    </div>
  );
};
