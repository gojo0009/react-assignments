# Assignment 10 — Movie Search Application

A responsive **Movie Search & Cinema Explorer (`CineFlow Pro`)** built with **React 19**, **Vite 6**, and **React Router v7**, integrated with the **OMDb API** for searching movies and series, displaying high-resolution posters, inspecting multi-source critic and audience ratings, browsing paginated results, and managing a persistent Favorites watchlist.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- Free [OMDb API Key](https://www.omdbapi.com/apikey.aspx)

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_10_Movie_Search_Application

# 2. Install dependencies
npm install

# 3. (Optional) Configure OMDb API Key via .env file
# Create a .env file inside Assignment_10_Movie_Search_Application:
# VITE_OMDB_API_KEY=your_omdb_api_key

# 4. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5178**).

> **Built-in API Key Panel & Demo Mode:** If you do not configure a `.env` file, the app provides an interactive **OMDb API Key Panel** right in the browser (stored safely in `localStorage`) and includes an offline **Demo Catalog** so you can explore search, posters, ratings, pagination, and favorites immediately before entering your OMDb key.

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features

- **Live OMDb Movie Search (`/search`)**:
  - Queries `https://www.omdbapi.com/?apikey=...&s=...&page=...` with optional **Format Filter** (`Movies`, `TV Series`, `Episodes`) and **Release Year** filter (`&y=YYYY`).
  - Synchronizes query, page, type, and year cleanly with URL search parameters (`?q=Batman&page=2&type=movie`), plus quick-search suggestion chips and recent search history.
  - Automatically deduplicates `imdbID` results and handles OMDb-specific errors (`Movie not found!`, `Too many results.`, `Invalid API key!`) with loading skeletons and retry controls.
- **High-Resolution Posters with Smart Fallbacks**:
  - 2:3 cinema aspect-ratio poster showcase with hover animation, format badges, IMDb rating overlays, and a styled fallback graphic whenever OMDb returns `Poster: "N/A"` or a broken image link.
- **Complete Movie Details (`/movie/:imdbID`)**:
  - Fetches full metadata via `https://www.omdbapi.com/?apikey=...&i=...&plot=full` with in-memory detail caching.
  - Ambient blurred poster backdrop, full synopsis, certificate rating (`PG-13`, `R`, `TV-MA`), runtime, release date, genre pills, awards highlight banner, director, writers, starring cast chips, language, country, box office, and external IMDb link.
- **Multi-Source Ratings Dashboard**:
  - Visual rating gauges and progress bars parsing OMDb's `Ratings` array alongside `imdbRating`, `imdbVotes`, and `Metascore`:
    - **IMDb** score out of 10 with vote count
    - **Rotten Tomatoes** percentage with Fresh/Rotten status
    - **Metacritic** color-coded score out of 100
- **Full OMDb Pagination**:
  - Supports OMDb's 10-results-per-page pagination up to 100 pages (`totalResults` range display, First/Previous/Next/Last buttons, smart numbered page window with ellipses, and a direct Jump-to-Page input).
- **Favorites — Add to and Select From (`/favorites` & Sidebar)**:
  - **Add / Remove Favorites**: 1-click heart button on every poster card and on the Movie Details page, automatically persisted to `localStorage` and enriched in the background with IMDb rating & genre data.
  - **Select From Favorites**: Open any saved movie directly from the **Sidebar Quick-Select Favorites** panel or from the dedicated **My Favorites Watchlist** (`/favorites`) page (complete with watchlist KPIs, local search, format filter, rating/year/title sorting, and Clear All modal).

---

## 📖 How to Use

### 1. Connect Your OMDb API Key
- Expand the **OMDb API Key Panel** at the top of `/search`, paste your free key from [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx), and click **Save Key**.
- The status pill in the top navigation bar switches from **Demo Mode** to **OMDb Live**.

### 2. Search & Paginate Movies
- Enter any title (e.g., *Inception*, *Batman*, *Interstellar*, *Dune*, *Breaking Bad*) and optionally pick a Format or Release Year.
- Scroll to the bottom of the poster grid and use the **Pagination Bar** (`Prev`, page numbers, `Next`, or **Go to page**) to browse across pages of OMDb results.

### 3. Inspect Movie Details & Ratings
- Click any poster or **View Details** to open `/movie/:imdbID`.
- Inspect the **Ratings & Critical Reception** cards (**IMDb**, **Rotten Tomatoes**, **Metacritic**), full plot synopsis, awards, box office, and cast & crew.

### 4. Add to and Select from Favorites
- Click the **Heart** icon on any movie card or **Add to Favorites** on a Movie Details page.
- Notice the movie immediately appears under **Select From Favorites** in the sidebar and inside **My Favorites** (`/favorites`).
- Click any saved favorite from the sidebar or watchlist to jump straight to its full details and ratings page.

---

## 🗺️ Application Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Redirect | Automatically redirects to `/search` |
| `/search` | `MovieSearch` | OMDb movie search, posters, filters, API key panel, and pagination |
| `/movie/:imdbID` | `MovieDetails` | Full movie details, ambient poster hero, ratings dashboard, cast & crew |
| `/favorites` | `Favorites` | Persistent Favorites watchlist with search, sort, stats, and selection |
| `*` | `NotFound` | Graceful 404 fallback page |

---

## 🛠️ Tech Stack

- **React 19**: Context API (`useMovies`), custom caching, controlled forms, error boundary
- **React Router v7**: Nested layout routing, `useParams`, `useSearchParams`, `useNavigate`
- **OMDb REST API**: Search (`?s=&page=`) and Full Detail/Ratings (`?i=&plot=full`) endpoints
- **Vite 6**: Fast development server and production bundling
- **Lucide React**: Cinema, star, heart, and navigation icons
- **Vanilla CSS**: Responsive dark cinema design system with 2:3 poster cards and mobile drawer

---

## 📁 Project Structure

```
Assignment_10_Movie_Search_Application/
├── src/
│   ├── api/
│   │   └── omdbApi.js               # OMDb REST client, deduplication, caching & demo fallback
│   ├── components/
│   │   ├── ApiKeyPanel.jsx          # Interactive OMDb API key manager (localStorage)
│   │   ├── ErrorBoundary.jsx        # Exception catcher
│   │   ├── Layout.jsx               # Shell layout with Navbar, Sidebar & ToastContainer
│   │   ├── Modal.jsx                # Reusable confirmation modal
│   │   ├── MovieCard.jsx            # Cinema poster card with favorite heart & rating badge
│   │   ├── MoviePoster.jsx          # 2:3 poster renderer with graceful fallback
│   │   ├── Navbar.jsx               # Sticky header with OMDb Live/Demo status & Favorites count
│   │   ├── Pagination.jsx           # Smart numbered pagination bar with page jump
│   │   ├── RatingsPanel.jsx         # IMDb, Rotten Tomatoes & Metacritic visual cards
│   │   ├── Sidebar.jsx              # Responsive drawer with Select-from-Favorites list
│   │   └── ToastContainer.jsx       # Notification toast stack
│   ├── context/
│   │   └── MovieContext.jsx         # API key, persistent favorites & recent search state
│   ├── data/
│   │   └── demoMovies.js            # Curated OMDb-schema catalog for Demo Mode
│   ├── pages/
│   │   ├── Favorites.jsx            # Persistent Favorites watchlist with filter & sort
│   │   ├── MovieDetails.jsx         # Full movie detail showcase & Ratings panel
│   │   ├── MovieSearch.jsx          # Movie search, poster grid & pagination
│   │   └── NotFound.jsx             # 404 fallback page
│   ├── utils/
│   │   └── ratings.js               # OMDb Ratings normalizer (IMDb / RT / Metacritic)
│   ├── App.jsx                      # Route definitions & providers
│   ├── index.css                    # Responsive cinema dark design system
│   └── main.jsx                     # React entry point
├── index.html
├── package.json
└── vite.config.js
```
