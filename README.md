# React Assignments Repository

A comprehensive collection of 13 production-quality React applications progressing from foundational component architecture and controlled forms to REST API integrations, React Router multi-page SPAs, JWT authentication, interactive data visualizations (Custom SVGs & Recharts + Material UI), JSON Server CRUD backends, and Redux Toolkit enterprise state management with automated Vitest suites.

> 🚀 **Live Portfolio Hub (All 13 Apps):** [**https://gojo0009.github.io/react-assignments/**](https://gojo0009.github.io/react-assignments/)

---

## 📚 Assignments Overview & Live Links

| Assignment | Directory | Live Demo | Core Features | Tech Stack |
| :--- | :--- | :--- | :--- | :--- |
| **Assignment 1** | [`Assignment_1_Personal_portfolio`](./Assignment_1_Personal_portfolio) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-1/) | **Personal Portfolio**<br>Engineering-notebook dark aesthetic, responsive sticky navbar, categorized interactive skill pills, and a controlled contact form with real-time validation. | React 19, Vite, Custom CSS |
| **Assignment 2** | [`Assignment_2_Student_information_portal`](./Assignment_2_Student_information_portal) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-2/) | **Student Information Portal**<br>Dual view modes (Cards & Table), interactive 8-semester grade editor, automatic CGPA calculation, live search, dynamic department filtering, and localStorage persistence. | React 19, Vite, Vanilla CSS |
| **Assignment 3** | [`Assignment_3_Employee_Directory`](./Assignment_3_Employee_Directory) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-3/) | **Farm Employee Directory**<br>Agricultural staff management, multi-field validation (10-digit phone, dual addresses), real-time department statistics, 5-minute live expiring "New" badge ticker, and search/sort controls. | React 18, CRA (`react-scripts`), CSS |
| **Assignment 4** | [`Assignment_4_Weather_dashboard`](./Assignment_4_Weather_dashboard) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-4/) | **Weather Dashboard**<br>Real-time atmospheric telemetry, dual-engine geocoding (OpenWeatherMap + Nominatim), GPS location, solar trajectory arc with countdown, 24h timeline with custom SVG sparkline, and animated weather backdrops. | React 19, Vite, Custom SVGs, CSS |
| **Assignment 5** | [`Assignment_5_Online_shopping_cart`](./Assignment_5_Online_shopping_cart) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-5/) | **Modern Hardware Storefront & PC Builder**<br>10-category hardware catalog, live market price ticker, custom PC builder with socket & wattage compatibility checks, multi-currency switcher (₹, $, €, £), promo coupons, and complete simulated checkout. | React 19, Vite, Tailwind CSS 3, React Router v7 |
| **Assignment 6** | [`Assignment_6_Task_Manager`](./Assignment_6_Task_Manager) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-6/) | **Task Manager with Routing**<br>Nested layout routing, dynamic deep links (`/tasks/:id`), URL search parameter sync, task lifecycle workflow (`Raised` → `Pending` → `Closed`), completed archive with 1-click restore, and route guard toggle. | React 19, Vite, Lucide Icons, Vanilla CSS, React Router v7 |
| **Assignment 7** | [`Assignment_7_Authentication_System`](./Assignment_7_Authentication_System) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-7/) | **Authentication System & Route Protection**<br>Complete user authentication (Login / Register / Logout), simulated RFC 7519 JWT tokens, interactive JWT debugger modal, live password strength meter, Remember Me persistence, and strict route guarding. | React 19, Vite, Lucide Icons, Custom CSS, React Router v7 |
| **Assignment 8** | [`Assignment_8_Expense_Tracker`](./Assignment_8_Expense_Tracker) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-8/) | **Expense Tracker & Financial Analytics**<br>Add/edit/delete income & expenses with Undo, monthly summary & budget tracker, category filtering with URL query sync, interactive SVG charts (Category Pie, Income vs Expense Bar, Daily Expense Trend Line), CSV export, multi-currency switcher, and localStorage persistence. | React 19, Vite, Lucide Icons, Custom SVGs, Vanilla CSS, React Router v7 |
| **Assignment 9** | [`Assignment_9_Blog_Application`](./Assignment_9_Blog_Application) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-9/) | **Blog Application using CRUD**<br>Full Create/Read/Update/Delete blog publishing studio backed by JSON Server (`db.json`), multimedia posts (text, images, YouTube/Vimeo/HTML5 videos), strictly enforced 1,000-word content limit with live meter, keyword search, and loading/error/empty-state handling. | React 19, Vite, JSON Server, Lucide Icons, Vanilla CSS, React Router v7 |
| **Assignment 10** | [`Assignment_10_Movie_Search_Application`](./Assignment_10_Movie_Search_Application) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-10/) | **Movie Search Application (OMDb API)**<br>Live OMDb movie & series search with type/year filters, high-res posters with fallbacks, full movie details, multi-source Ratings (IMDb, Rotten Tomatoes, Metacritic), multi-page pagination, persistent Favorites (add & quick-select), and built-in API key manager with Demo Mode. | React 19, Vite, OMDb API, Lucide Icons, Vanilla CSS, React Router v7 |
| **Assignment 11** | [`Assignment_11_React_Dashboard`](./Assignment_11_React_Dashboard) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-11/) | **React Order Management Dashboard**<br>Analytics dashboard featuring Revenue, Sales, Orders, Customers & Recent Orders widgets, Recharts Revenue/Sales Trend Line Chart & Order Status Pie Chart, colored status indicators (`● Completed`, `● Processing`, `● Pending`, `● Cancelled`), Date Range / Category / Status filtering, and Dark/Light MUI theme switcher. | React 19, Vite, Material UI (MUI v7), Recharts v3, React Router v7 |
| **Assignment 12** | [`Assignment_12_Redux_Ecommerce`](./Assignment_12_Redux_Ecommerce) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-12/) | **Redux Toolkit E-Commerce Application**<br>Fake Store API catalog normalized via `createEntityAdapter()`, `createAsyncThunk()` async flows, memoized `createSelector` cart pricing (subtotal, bulk & coupon discounts, tax, shipping, final price) & product filters, custom action-logger & localStorage persistence middleware, protected checkout/order history, live Redux Action Inspector, and Vitest test suite. | React 19, Vite, Redux Toolkit, React Redux, Lucide Icons, React Router v7, Vitest |
| **Assignment 13** | [`Assignment_13_Attendance_System`](./Assignment_13_Attendance_System) | [Live ↗](https://gojo0009.github.io/react-assignments/assignment-13/) | **Student Attendance Management System (Redux Toolkit)**<br>Multi-slice Redux store (`students`, `subjects`, `attendance`, `filters`), Student CRUD & search/filter, duplicate-proof attendance marking (`P`, `A`, `PL`, `E`, `L`) via `createAsyncThunk()`, configurable low-attendance threshold alerts (`< 45%`), Daily/Monthly reports, interactive percentage charts, CSV exports, custom middleware, and Vitest suite. | React 19, Vite, Redux Toolkit, React Redux, Lucide Icons, React Router v7, Vitest |

---

## 🌐 Automated GitHub Pages Deployment

All 13 assignments and the unified landing portal ([`pages-portal/index.html`](./pages-portal/index.html)) are automatically built and deployed to GitHub Pages via [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) on every push to `main`.

---

## 🛠️ Quick Start Guide

Each assignment is a standalone project with its own `package.json`, dependencies, and dedicated `README.md`.

```bash
# 1. Clone the repository
git clone https://github.com/gojo0009/react-assignments.git
cd react-assignments

# 2. Navigate into any assignment folder, e.g., Assignment 12:
cd Assignment_12_Redux_Ecommerce

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

### Special Commands by Assignment
- **Assignment 3**: Run `npm start` (Create React App).
- **Assignment 9**: Run `npm run dev:all` to launch both **JSON Server** (`http://localhost:3001/blogs`) and **Vite** (`http://localhost:5177`) together.
- **Assignments 12 & 13**: Run `npm test` to execute the **Vitest** Redux Toolkit unit and integration test suites.

Refer to each assignment's individual `README.md` for complete feature breakdowns, API key setup instructions, routes, and architecture diagrams.

---

## 🔗 Repository & Live Site

- **Live Portal**: [https://gojo0009.github.io/react-assignments/](https://gojo0009.github.io/react-assignments/)
- **GitHub**: [gojo0009/react-assignments](https://github.com/gojo0009/react-assignments)
