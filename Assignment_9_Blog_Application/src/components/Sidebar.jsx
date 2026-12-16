import React, { useMemo } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  PenSquare,
  Image as ImageIcon,
  Video,
  Layers,
  Server
} from 'lucide-react';
import { useBlogs } from '../context/BlogContext';
import { BLOG_CATEGORIES } from '../utils/media';
import { API_BASE_URL } from '../api/blogApi';

export const Sidebar = ({ isMobileOpen = false, onCloseMobile = () => {} }) => {
  const { blogs, apiOnline } = useBlogs();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get('category') || '';
  const activeMedia = searchParams.get('media') || '';

  const counts = useMemo(() => {
    const byCategory = {};
    let withImages = 0;
    let withVideos = 0;

    blogs.forEach((b) => {
      byCategory[b.category] = (byCategory[b.category] || 0) + 1;
      const m = Array.isArray(b.media) ? b.media : [];
      if (b.coverImage || m.some((item) => item.type === 'image')) withImages += 1;
      if (m.some((item) => item.type === 'video')) withVideos += 1;
    });

    return { byCategory, withImages, withVideos };
  }, [blogs]);

  return (
    <>
      {isMobileOpen && (
        <div className="sidebar-mobile-backdrop" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div>
          <div className="sidebar-heading">Navigation</div>
          <div className="sidebar-menu">
            <NavLink
              to="/blogs"
              end
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `sidebar-link ${isActive && !location.search ? 'active' : ''}`
              }
            >
              <div className="sidebar-link-left">
                <BookOpen size={16} />
                <span>All Articles</span>
              </div>
              <span className="sidebar-count">{blogs.length}</span>
            </NavLink>

            <NavLink
              to="/create"
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <PenSquare size={16} />
                <span>Create Post</span>
              </div>
            </NavLink>
          </div>
        </div>

        {/* Media Filter Shortcuts */}
        <div>
          <div className="sidebar-heading">Media Type</div>
          <div className="sidebar-menu">
            <Link
              to="/blogs?media=images"
              onClick={onCloseMobile}
              className={`sidebar-link ${activeMedia === 'images' ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <ImageIcon size={15} color="#a5b4fc" />
                <span>With Images</span>
              </div>
              <span className="sidebar-count">{counts.withImages}</span>
            </Link>

            <Link
              to="/blogs?media=videos"
              onClick={onCloseMobile}
              className={`sidebar-link ${activeMedia === 'videos' ? 'active' : ''}`}
            >
              <div className="sidebar-link-left">
                <Video size={15} color="#7dd3fc" />
                <span>With Videos</span>
              </div>
              <span className="sidebar-count">{counts.withVideos}</span>
            </Link>
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="sidebar-heading">Categories</div>
          <div className="sidebar-menu">
            {BLOG_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/blogs?category=${encodeURIComponent(cat.name)}`}
                onClick={onCloseMobile}
                className={`sidebar-link ${activeCategory === cat.name ? 'active' : ''}`}
              >
                <div className="sidebar-link-left">
                  <span
                    className="sidebar-cat-dot"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.name}</span>
                </div>
                <span className="sidebar-count">{counts.byCategory[cat.name] || 0}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* REST API Info Box */}
        <div className="sidebar-api-card">
          <div className="sidebar-api-header">
            <Server size={14} color={apiOnline === false ? '#fb7185' : '#34d399'} />
            <span>JSON Server REST API</span>
          </div>
          <code className="sidebar-api-url">{API_BASE_URL}</code>
          <div className="sidebar-api-meta">
            <Layers size={12} />
            <span>1,000-word limit enforced</span>
          </div>
        </div>
      </aside>
    </>
  );
};
