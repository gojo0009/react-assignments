import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchBlogs,
  fetchBlogById,
  createBlog,
  updateBlog,
  deleteBlog
} from '../api/blogApi';

const BlogContext = createContext();

export const BlogProvider = ({ children }) => {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiOnline, setApiOnline] = useState(null); // null | true | false
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const loadBlogs = useCallback(async (keyword = '') => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchBlogs(keyword);
      setBlogs(data);
      setApiOnline(true);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch blog posts.');
      setApiOnline(false);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const getBlogById = useCallback(async (id) => {
    const blog = await fetchBlogById(id);
    setApiOnline(true);
    return blog;
  }, []);

  const addBlog = useCallback(
    async (blogData) => {
      const created = await createBlog(blogData);
      setBlogs((prev) => [created, ...prev]);
      setApiOnline(true);
      setError(null);
      notify(`Published "${created.title}".`, 'success');
      return created;
    },
    [notify]
  );

  const editBlog = useCallback(
    async (id, blogData, existingCreatedAt) => {
      const updated = await updateBlog(id, blogData, existingCreatedAt);
      setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setApiOnline(true);
      setError(null);
      notify(`Updated "${updated.title}".`, 'info');
      return updated;
    },
    [notify]
  );

  const removeBlog = useCallback(
    async (id) => {
      const target = blogs.find((b) => b.id === id);
      await deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      setApiOnline(true);
      notify(target ? `Deleted "${target.title}".` : 'Blog post deleted.', 'danger');
    },
    [blogs, notify]
  );

  return (
    <BlogContext.Provider
      value={{
        blogs,
        isLoading,
        error,
        apiOnline,
        toasts,
        loadBlogs,
        getBlogById,
        addBlog,
        editBlog,
        removeBlog,
        notify,
        dismissToast
      }}
    >
      {children}
    </BlogContext.Provider>
  );
};

export const useBlogs = () => {
  const ctx = useContext(BlogContext);
  if (!ctx) {
    throw new Error('useBlogs must be used within a BlogProvider');
  }
  return ctx;
};
