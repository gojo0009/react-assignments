# Assignment 8 — Expense Tracker

A responsive **Expense Tracker & Financial Analytics Single Page Application (SPA)** developed with **React 19**, **Vite 6**, and **React Router v7**, enabling users to record, manage, categorize, search, filter, visualize, and export their personal income and expenses with automatic `localStorage` persistence.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_8_Expense_Tracker

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5176**).

### Build for Production
```bash
npm run build
npm run preview
```

---

## ✨ Features

- **Add, Edit & Delete Income / Expenses**:
  - Controlled transaction form supporting **Expense** and **Income** entries with real-time validation.
  - Visual category selector (9 expense categories + 6 income categories), payment method selection, date picker, notes, and 1-click quick-fill presets.
  - Safe deletion with confirmation modal plus an instant **Undo** action inside the notification toast.
- **Monthly Summary & Budget Tracking**:
  - Month stepper (`<` / `>`) and dropdown selector synchronized across Dashboard and Analytics views.
  - Executive KPI cards displaying **Net Monthly Balance**, **Monthly Income**, **Monthly Expenses**, and **Avg. Daily Expense** with month-over-month percentage deltas and savings rate.
  - Inline editable **Monthly Budget** progress bar in the sidebar with warning and over-budget indicators.
- **Category Filter, Live Search & URL Query Sync**:
  - Dedicated Transactions Ledger (`/transactions`) with real-time keyword search, Type filter (`All` / `Expense` / `Income`), Category dropdown + interactive quick-filter category pills, Month filter, and Sorting (`Newest`, `Oldest`, `Highest Amount`, `Lowest Amount`, `Title A–Z`).
  - Live filtered subtotal bar showing matching count, filtered income, filtered expense, and net cashflow.
  - All active filters sync cleanly to URL search parameters (`?type=expense&category=...&month=...`), plus List / Card Grid layout switching.
- **Interactive Data Visualizations (Zero-Dependency Responsive SVGs)**:
  - **Pie Chart — Expenses by Category**: Interactive donut chart with hover slice elevation, dynamic center readout, percentage legend bars, and click-to-filter category drilldown.
  - **Bar Chart — Income vs Expense**: Grouped emerald vs. rose bar chart with toggle between **6-Month Trend** and **Weekly (Selected Month)** modes, interactive hover inspection strip, and click-to-switch month support.
  - **Line Chart — Per-Day Expenses Trend**: Smooth daily expenditure area/line chart across every day of the selected month with **Per Day** / **Cumulative** toggle, dashed **Daily Average** reference line, peak spending day callout, and interactive day-by-day hover crosshair.
- **RFC 4180 CSV Export**:
  - 1-click **Export CSV** available from the Navbar (all records), Dashboard & Analytics (selected month), and Transactions Ledger (currently filtered subset).
  - Escapes commas/quotes safely, prevents CSV formula injection, appends summary totals, and includes a UTF-8 BOM for clean spreadsheet import.
- **Multi-Currency & LocalStorage Persistence**:
  - Instant currency switcher (`₹ INR`, `$ USD`, `€ EUR`, `£ GBP`) persisted alongside transactions and monthly budget in `localStorage`.
  - Pre-loaded with dynamically dated multi-month sample transactions on first visit, with 1-click **Reset Demo Data** and **Clear All Data** controls.

---

## 📖 How to Use

### 1. Exploring the Dashboard (`/dashboard`)
- Review the four **Monthly Summary** KPI cards at the top and switch months using the `<` / `>` month stepper.
- Inspect all three live charts directly on the dashboard:
  - Hover or click any category in the **Expenses by Category Pie Chart** to filter transactions for that category.
  - Toggle the **Income vs Expense Bar Chart** between **6 Months** and **Weekly**, or click a month bar to jump to that month.
  - Hover across the **Per-Day Expenses Trend Line Chart** to inspect exact daily totals and toggle between **Per Day** and **Cumulative** curves.

### 2. Adding or Editing an Expense / Income
1. Click **Add Entry** in the Dashboard header (opens a quick modal) or navigate to **Add Entry** (`/add-expense`) in the navbar/sidebar.
2. Choose **Expense** or **Income**, fill in Title, Amount, Date, Payment Method, Category, and optional Notes (or click a **Quick Fill Preset** chip).
3. Click **Record Expense** / **Record Income**. All KPIs, charts, and `localStorage` update immediately.
4. To edit an entry later, click the pencil icon on any transaction row or card.

### 3. Deleting an Expense (with Undo)
- Click the trash icon on any transaction and confirm in the dialog.
- If deleted by mistake, click **Undo** inside the bottom-right notification toast to restore the transaction immediately.

### 4. Searching & Filtering by Category (`/transactions`)
- Navigate to **Transactions** (`/transactions`).
- Click any category pill (e.g., *Food & Dining*, *Housing & Rent*, *Shopping*) or combine the search box, type dropdown, month selector, and sort menu.
- Notice how the filtered subtotal strip and browser URL query string update live.

### 5. Exporting to CSV
- Click **Export CSV** in the top navigation bar to download the complete ledger, in the Dashboard/Analytics header to download the selected month, or in the Transactions filter bar to export only the currently filtered view.

---

## 🗺️ Application Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Redirect | Automatically redirects to `/dashboard` |
| `/dashboard` | `Dashboard` | Monthly summary cards, Pie/Bar/Line charts, quick add modal, and recent transactions |
| `/transactions` | `Transactions` | Full searchable, filterable, sortable ledger with URL query sync and filtered CSV export |
| `/add-expense` | `AddTransaction` | Dedicated controlled form with quick presets and live monthly balance pulse |
| `/analytics` | `Analytics` | Deep monthly scorecard, full charts, ranked category table, and automated insights |
| `*` | `NotFound` | Graceful 404 fallback page |

---

## 🛠️ Tech Stack

- **React 19**: Context API (`useExpenses`), memoized analytics selectors, controlled forms, error boundary
- **React Router v7**: Nested layout routing, `<NavLink>`, `useSearchParams`, `useNavigate`
- **Vite 6**: Fast development server and production bundling
- **Lucide React**: Crisp, consistent iconography
- **Custom Responsive SVGs & Vanilla CSS**: Glassmorphic dark design system, mobile drawer navigation, and interactive Pie, Bar, and Line charts

---

## 📁 Project Structure

```
Assignment_8_Expense_Tracker/
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   ├── CategoryPieChart.jsx       # Interactive SVG Pie/Donut chart by category
│   │   │   ├── DailyTrendLineChart.jsx    # Interactive SVG per-day expense trend line chart
│   │   │   └── IncomeExpenseBarChart.jsx  # Interactive SVG Income vs Expense bar chart
│   │   ├── CategoryIcon.jsx               # Lucide icon resolver for categories
│   │   ├── ErrorBoundary.jsx              # Exception catcher
│   │   ├── FilterBar.jsx                  # Search, category pills, month & sort controls
│   │   ├── Layout.jsx                     # App shell with Navbar, Sidebar & ToastContainer
│   │   ├── Modal.jsx                      # Accessible reusable dialog modal
│   │   ├── Navbar.jsx                     # Sticky header with currency switcher & CSV export
│   │   ├── Sidebar.jsx                    # Responsive drawer, budget meter & category links
│   │   ├── StatCard.jsx                   # Monthly summary KPI card with delta badges
│   │   ├── ToastContainer.jsx             # Notification toast stack with Undo support
│   │   ├── TransactionForm.jsx            # Controlled Add/Edit form with presets
│   │   └── TransactionItem.jsx            # List row & card grid transaction views
│   ├── context/
│   │   └── ExpenseContext.jsx             # Centralized state & localStorage persistence
│   ├── pages/
│   │   ├── AddTransaction.jsx             # Dedicated Add Income/Expense page
│   │   ├── Analytics.jsx                  # Deep Monthly Summary, charts & insights
│   │   ├── Dashboard.jsx                  # Executive financial overview & all 3 charts
│   │   ├── NotFound.jsx                   # 404 fallback page
│   │   └── Transactions.jsx               # Searchable/filterable ledger with URL sync
│   ├── utils/
│   │   ├── analytics.js                   # Monthly summary, category, bar & daily aggregations
│   │   ├── categories.js                  # Expense/income categories, colors & payment methods
│   │   ├── csvExport.js                   # RFC 4180 CSV generator & download utility
│   │   ├── currency.js                    # Multi-currency & compact chart tick formatters
│   │   └── sampleData.js                  # Dynamically dated multi-month demo generator
│   ├── App.jsx                            # Route definitions & providers
│   ├── index.css                          # Responsive dark design system & tokens
│   └── main.jsx                           # React entry point
├── index.html
├── package.json
└── vite.config.js
```
