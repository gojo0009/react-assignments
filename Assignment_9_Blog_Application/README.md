# Assignment 9 — Blog Application using CRUD

A responsive **Blog Publishing & Management Application (`InkFlow Pro`)** built with **React 19**, **Vite 6**, **React Router v7**, and **JSON Server**, supporting complete **CRUD** operations (`Create`, `Read`, `Update`, `Delete`) for multimedia blog posts containing **text, images, and videos**, a strictly enforced **1,000-word maximum content limit**, live keyword search, and comprehensive loading, error, and empty-state feedback.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start (Recommended — Starts JSON Server + Vite Together)
```bash
# 1. Navigate to the project directory
cd Assignment_9_Blog_Application

# 2. Install dependencies
npm install

# 3. Start both JSON Server (port 3001) and Vite (port 5177) concurrently
npm run dev:all
```

### Or Run Frontend & Mock REST API in Separate Terminals
```bash
# Terminal 1 — Start JSON Server watching db.json on port 3001
npm run server

# Terminal 2 — Start React / Vite dev server on port 5177
npm run dev
```

- **Frontend App**: http://localhost:5177
- **JSON Server REST API**: http://localhost:3001/blogs

> **Optional Custom API URL:** Override the REST endpoint using `VITE_API_URL` in a `.env` file (defaults to `http://localhost:3001/blogs`).

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features

- **Full REST CRUD Backed by JSON Server (`db.json`)**:
  - **Read All (`GET /blogs`)**: Displays all published posts in Grid or List layout with cover banners, media counts, read time, word count, tags, and summary metrics.
  - **View Blog (`GET /blogs/:id`)**: Full editorial article reader displaying formatted prose, cover banner, attached image gallery (with click-to-zoom lightbox), and embedded video players.
  - **Add Blog (`POST /blogs`)**: Controlled publishing studio with metadata, cover image (URL or local upload ≤ 2 MB), rich text formatting helpers, live preview tab, and image/video attachments.
  - **Edit Blog (`PUT /blogs/:id`)**: Pre-fills existing text, cover image, tags, and media attachments, preserving original creation timestamps while updating `updatedAt`.
  - **Delete Blog (`DELETE /blogs/:id`)**: Confirmation modal with async loading indicator and permanent removal from `db.json`.
- **Multimedia Blog Support (Text, Images & Videos)**:
  - **Text**: Clean editorial rendering for paragraphs, `## Headings`, `- Bullets`, and `> Blockquotes`.
  - **Images**: Supports both external image URLs and local image uploads (Base64 data URLs with 2 MB guard), graceful broken-image fallback, and click-to-zoom lightbox viewer.
  - **Videos**: Automatic normalization for **YouTube** (`watch?v=`, `youtu.be/`, `embed/`, `shorts/`), **Vimeo**, and direct **HTML5 MP4/WebM/OGG** streams inside responsive 16:9 containers.
- **Strict 1,000-Word Maximum Content Limit**:
  - Real-time word counter (`X / 1,000 words`), remaining word count, estimated reading time, and color-coded progress bar (Indigo/Green → Amber at 850+ words → Rose above 1,000 words).
  - Enforced both in editor validation (blocking submission and providing a 1-click **Trim to 1,000 Words** button) and defensively inside `src/api/blogApi.js`.
- **Keyword Search & Multi-Filter Discovery**:
  - Debounced keyword search querying JSON Server (`GET /blogs?q=keyword`) synced live with URL query parameters (`?q=...&category=...&media=...&sort=...`).
  - Combine keyword search with Category filter, Media Type filter (`With Images` / `With Videos`), and Sort options.
- **Error and Information Handling**:
  - **Loading Indicator**: Animated loading banner and skeleton cards while fetching blog lists, single articles, or search results, plus inline button spinners during save/delete operations.
  - **API Error Display**: Clear alert panel with exact failure reason, JSON Server startup command hint, live navbar API status pill (`JSON Server` / `API Offline`), and 1-click **Retry API Request** button.
  - **Empty State Messaging**: Distinct contextual messages when `db.json` contains zero blogs vs. when no blogs match an active search keyword or filter.

---

## 📖 How to Use & Test Guide

### 1. Browse & Search Blogs (`/blogs`)
- Launch with `npm run dev:all` and open `http://localhost:5177`.
- Type a keyword (e.g., `React`, `JSON Server`, `Dark`, `Video`) into the search box — after a short debounce, it queries `GET /blogs?q=...` and updates the URL and results.
- Combine with the **Category**, **Media**, and **Sort** dropdowns or switch between **Grid** and **List** layouts.

### 2. View a Multimedia Blog Post (`/blogs/:id`)
- Click **Read Post** or any card title to view the full article.
- Click any attached image's expand button to view it in the full-screen lightbox.
- Play embedded YouTube or HTML5 MP4 video attachments right inside the article.

### 3. Add a Blog & Test the 1,000-Word Limit (`/create`)
1. Click **Write New Blog**.
2. Enter a Title, Author, Category, Tags, and optional Cover Image.
3. Type or paste content into the editor and watch the live **Word Limit Meter** update.
4. Paste more than 1,000 words to observe the red warning bar, disabled submit state, and 1-click **Trim to 1,000 Words** helper.
5. Attach an image (URL, local upload, or **Demo Image**) and/or a video (YouTube, Vimeo, MP4 URL, or **Demo Video**), switch to **Live Preview**, and click **Publish Blog Post**.

### 4. Edit & Delete Blogs
- Open any post (or use the card action buttons) to **Edit** (`/edit/:id`) and save changes via `PUT /blogs/:id`.
- Click **Delete** and confirm in the modal to permanently delete the record from `db.json` via `DELETE /blogs/:id`.

### 5. Testing Loading, Error & Empty States
- **Error Handling**: Stop the JSON Server terminal (`Ctrl+C`) and click **Refresh** in the app — the navbar status switches to **API Offline** and displays the error recovery card with a **Retry API Request** button.
- **Empty State**: Search for an unmatched keyword (e.g., `zzzzzz`) or delete all posts to view the contextual empty-state views.

---

## 🌐 JSON Server REST API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/blogs?_sort=createdAt&_order=desc` | Fetch all blog posts sorted newest first |
| `GET` | `/blogs?q=<keyword>` | Search blog posts matching a keyword |
| `GET` | `/blogs/:id` | Fetch a single blog post by ID |
| `POST` | `/blogs` | Create and persist a new blog post in `db.json` |
| `PUT` | `/blogs/:id` | Update an existing blog post in `db.json` |
| `DELETE` | `/blogs/:id` | Delete a blog post permanently from `db.json` |

---

## 🗺️ Application Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Redirect | Automatically redirects to `/blogs` |
| `/blogs` | `BlogList` | Searchable, filterable feed of all blog posts with CRUD controls |
| `/blogs/:id` | `BlogDetail` | Full multimedia blog post reader with image lightbox & video player |
| `/create` | `CreateBlog` | Controlled Add Blog studio with 1,000-word enforcement & media builder |
| `/edit/:id` | `EditBlog` | Controlled Edit Blog studio pre-populated from `GET /blogs/:id` |
| `*` | `NotFound` | Graceful 404 fallback page |

---

## 🛠️ Tech Stack

- **React 19**: Context API (`useBlogs`), controlled forms, error boundary, memoized filtering
- **React Router v7**: Nested layout routing, `useParams`, `useSearchParams`, `useNavigate`
- **JSON Server (`0.17.4`)**: Local REST API backed by `db.json` (`blogs` collection)
- **Vite 6**: Fast development server and production bundling
- **Lucide React**: Crisp editorial and media UI icons
- **Vanilla CSS**: Responsive obsidian-slate dark design system with mobile drawer navigation

---

## 📁 Project Structure

```
Assignment_9_Blog_Application/
├── db.json                            # JSON Server mock database (blogs collection)
├── src/
│   ├── api/
│   │   └── blogApi.js                 # REST client (GET, POST, PUT, DELETE) & word guard
│   ├── components/
│   │   ├── ArticleContent.jsx         # Safe editorial prose formatter
│   │   ├── BlogCard.jsx               # Grid & list blog post preview card
│   │   ├── BlogForm.jsx               # Add/Edit form with 1,000-word limit & media builder
│   │   ├── ErrorBoundary.jsx          # Exception catcher
│   │   ├── Layout.jsx                 # App shell with Navbar, Sidebar & ToastContainer
│   │   ├── MediaRenderer.jsx          # Image fallback/zoom + YouTube/Vimeo/HTML5 video player
│   │   ├── Modal.jsx                  # Async-aware confirmation dialog modal
│   │   ├── Navbar.jsx                 # Sticky header with live JSON Server status pill
│   │   ├── Sidebar.jsx                # Responsive drawer with categories & media filters
│   │   ├── StatusViews.jsx            # Loading indicator, API error card & empty states
│   │   └── ToastContainer.jsx         # Notification toast stack
│   ├── context/
│   │   └── BlogContext.jsx            # Centralized blog state & REST CRUD actions
│   ├── pages/
│   │   ├── BlogDetail.jsx             # View full blog post with images, videos & lightbox
│   │   ├── BlogList.jsx               # Main feed with keyword search & CRUD actions
│   │   ├── CreateBlog.jsx             # Add Blog page
│   │   ├── EditBlog.jsx               # Edit Blog page
│   │   └── NotFound.jsx               # 404 fallback page
│   ├── utils/
│   │   ├── media.js                   # Video URL parser, image FileReader & category tokens
│   │   └── wordCount.js               # 1,000-word counter, read time & trim utilities
│   ├── App.jsx                        # Route definitions & providers
│   ├── index.css                      # Responsive dark design system
│   └── main.jsx                       # React entry point
├── index.html
├── package.json
└── vite.config.js
```
