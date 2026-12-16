# Assignment 11 — React Dashboard (Order Management System)

An enterprise **Order Management Analytics Dashboard (`OrderFlow Pro`)** developed with **React 19**, **Material UI (MUI v7)**, **Recharts v3**, **React Router v7**, and **Vite 6**, featuring executive KPI widgets, interactive graphical visualizations, colored order status indicators, real-time filtering by Date Range / Category / Status, and live order management.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_11_React_Dashboard

# 2. Install dependencies (Material UI, Recharts, React Router)
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5179**).

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features

- **Five Core Dashboard Widgets (Material UI)**:
  - **Revenue**: Recognized revenue total with average order value and period-over-period growth delta badge.
  - **Sales**: Total units sold across fulfilled and active orders with comparison delta.
  - **Orders**: Total order count with completion rate progress bar and delivered count.
  - **Customers**: Unique active customers and repeat buyer rate in the active date window.
  - **Recent Orders**: Sortable Material UI table showing Order ID, Customer avatar & city, Product & Category chip, Units, Date, Revenue, and colored status badges, with click-to-inspect modal and live status updates.
- **Interactive Graphical Displays (Recharts)**:
  - **Revenue / Sales Trend — Line Chart**: Responsive Recharts `<LineChart>` with dual Y-axes tracking Revenue and Sales Units over time, metric view toggle (**Both** / **Revenue** / **Sales**), dashed gridlines, and themed custom tooltip.
  - **Order Status — Pie Chart**: Responsive Recharts `<PieChart>` (donut style) breaking down orders across all four statuses with center order count, custom tooltip, progress breakdown bars, and click-to-filter status selection.
- **Colored Order Status Indicators**:
  - `● Completed` — Emerald (`#10b981`)
  - `● Processing` — Blue (`#3b82f6`)
  - `● Pending` — Amber (`#f59e0b`)
  - `● Cancelled` — Rose (`#f43f5e`)
- **Multi-Dimensional Filtering (Date Range / Category / Status)**:
  - **Date Range**: Start Date & End Date pickers plus quick presets (**Last 7D**, **Last 30D**, **Last 90D**, **All Time**).
  - **Category**: Filter across 6 product categories (*Electronics*, *Apparel*, *Home & Kitchen*, *Accessories*, *Fitness*, *Books & Media*).
  - **Status**: Filter via dropdown, quick colored status chips, sidebar status list, or directly clicking slices on the Pie Chart.
  - All widgets, charts, and tables update instantaneously from the same filtered dataset.
- **Interactive Order Management & Material UI Polish**:
  - Create new orders via the **+ New Order** MUI Dialog or click any order row to inspect full details and update its fulfillment status live.
  - Dedicated **Orders Directory** (`/orders`) with pagination & sorting, and **Customer Analytics** (`/customers`).
  - Built-in **Dark / Light Theme Switcher** (`ThemeProvider`), **USD / INR** currency toggle, and `localStorage` persistence.

---

## 📖 How to Use

### 1. Filtering the Dashboard (`/dashboard`)
- Use the **Last 7D / 30D / 90D / All Time** presets or pick custom **Start Date** and **End Date** bounds.
- Narrow down by **Category** (e.g., *Electronics*) or click any colored status indicator (`● Completed`, `● Processing`, `● Pending`, `● Cancelled`) to watch every KPI widget, the Recharts Line Chart, the Pie Chart, and the Recent Orders table recalculate together.

### 2. Exploring the Recharts Visualizations
- In **Revenue / Sales Trend**, toggle between **Both**, **Revenue**, and **Sales** and hover across data points for exact daily or weekly breakdowns.
- In **Order Status Breakdown**, hover slices to inspect order counts and monetary volume, or click a slice to filter orders by that status.

### 3. Updating Order Status & Adding New Orders
- Click any row in **Recent Orders** (or **All Orders**) to open the Order Details modal and change its status (e.g., `Pending` → `Processing` → `Completed`).
- Click **New Order** in the top Material UI AppBar to log a new order and observe live chart and KPI updates.

---

## 🗺️ Application Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Redirect | Automatically redirects to `/dashboard` |
| `/dashboard` | `Dashboard` | Revenue, Sales, Orders, Customers, Recent Orders widgets + Recharts Line & Pie charts |
| `/orders` | `OrdersPage` | Full paginated, sortable Order Management table with status updater |
| `/customers` | `CustomersPage` | Customer spend leaderboard, order frequency, and latest order status |

---

## 🛠️ Tech Stack

- **React 19**: Context API (`useOrders`), memoized analytics selectors, error boundary
- **Material UI (MUI v7)**: `ThemeProvider`, `AppBar`, `Drawer`, `Grid`, `Card`, `Table`, `Dialog`, `Select`, `Chip`, `Snackbar`, `@mui/icons-material`
- **Recharts v3**: `ResponsiveContainer`, `LineChart`, `PieChart`, `Tooltip`, `Legend`, `CartesianGrid`, `Cell`
- **React Router v7**: Nested layout routing and active sidebar navigation
- **Vite 6**: Fast development server and production bundling

---

## 📁 Project Structure

```
Assignment_11_React_Dashboard/
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   ├── OrderStatusPieChart.jsx    # Recharts PieChart + colored status breakdown
│   │   │   └── RevenueSalesLineChart.jsx  # Recharts dual-axis LineChart for Revenue/Sales
│   │   ├── DashboardLayout.jsx            # MUI AppBar, responsive Drawer & Snackbar
│   │   ├── ErrorBoundary.jsx              # Exception catcher
│   │   ├── FilterToolbar.jsx              # Date Range, Category & Status MUI filters
│   │   ├── KpiCard.jsx                    # Reusable MUI KPI widget card
│   │   ├── NewOrderDialog.jsx             # MUI Dialog to create live orders
│   │   ├── RecentOrdersTable.jsx          # Sortable/paginated MUI Table + Detail Dialog
│   │   └── StatusBadge.jsx                # Colored status indicator (● Completed/Processing/Pending/Cancelled)
│   ├── context/
│   │   └── OrderContext.jsx               # Centralized order state, filters, theme & localStorage
│   ├── data/
│   │   └── ordersData.js                  # Dynamically dated 90-day order management dataset
│   ├── pages/
│   │   ├── CustomersPage.jsx              # Customer insights view
│   │   ├── Dashboard.jsx                  # Main analytics dashboard view
│   │   └── OrdersPage.jsx                 # Full paginated orders directory
│   ├── theme/
│   │   └── createAppTheme.js              # Material UI Dark & Light theme configuration
│   ├── utils/
│   │   ├── dashboardAnalytics.js          # Filtering, KPI deltas, Line & Pie aggregations
│   │   └── statusConfig.js                # Status colors, metadata & category palette
│   ├── App.jsx                            # ThemeProvider & Router definitions
│   ├── index.css                          # Global scrollbar & base styles
│   └── main.jsx                           # React entry point
├── index.html
├── package.json
└── vite.config.js
```
