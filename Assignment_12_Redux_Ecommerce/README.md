# Assignment 12 — Redux Toolkit E-Commerce Application

A full-featured **E-Commerce Single Page Application (`StoreFlow Pro`)** powered by **Redux Toolkit (`@reduxjs/toolkit`)**, **React Redux**, **React 19**, **React Router v7**, and the **Fake Store API**, demonstrating normalized entity state, async thunks, memoized selectors, custom logging & persistence middleware, protected checkout/order workflows, and automated Vitest unit & integration tests.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_12_Redux_Ecommerce

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5180**).

### Run Automated Redux Test Suite
```bash
npm test
```

### Build for Production
```bash
npm run build
npm run preview
```

---

## 🧠 Redux Toolkit Concepts Demonstrated

| Concept | Implementation |
| :--- | :--- |
| **`configureStore()`** | [`src/store/index.js`](./src/store/index.js) — Combines `products`, `cart`, `auth`, and `orders` slices, hydrates preloaded persisted state, and registers custom middleware. |
| **`createSlice()`** | Dedicated slices for [`productsSlice.js`](./src/store/slices/productsSlice.js), [`cartSlice.js`](./src/store/slices/cartSlice.js), [`authSlice.js`](./src/store/slices/authSlice.js), and [`ordersSlice.js`](./src/store/slices/ordersSlice.js). |
| **`createAsyncThunk()` & `extraReducers`** | `fetchProducts`, `fetchCategories`, `fetchProductById` (Fake Store API), `loginUserAsync` (simulated auth), and `placeOrderAsync` (simulated checkout) handling `pending`, `fulfilled`, and `rejected` states — plus cross-slice cart clearing in `cartSlice` on `placeOrderAsync.fulfilled`. |
| **`createEntityAdapter()`** | Normalizes Fake Store API products into `{ ids, entities }` inside `productsSlice` with generated selectors (`selectAllProducts`, `selectProductById`, `selectTotalProducts`). |
| **Memoized Selectors (`createSelector`)** | [`productSelectors.js`](./src/store/selectors/productSelectors.js) (`selectFilteredAndSortedProducts`, `selectCategoryCounts`, `selectRelatedProducts`) & [`cartSelectors.js`](./src/store/selectors/cartSelectors.js) (`selectCartTotals` computing subtotal, bulk & promo discounts, 10% tax, shipping, and final price). |
| **Custom Middleware** | [`actionLoggerMiddleware.js`](./src/store/middleware/actionLoggerMiddleware.js) (logs actions, measures timing, tracks async phases, powers the in-app **Redux Log Inspector Modal**) & [`persistenceMiddleware.js`](./src/store/middleware/persistenceMiddleware.js) (persists cart, currency preference, auth session, and order history to `localStorage`). |
| **Automated Testing (Vitest)** | [`src/store/__tests__/`](./src/store/__tests__) — Tests reducers, normalized entities, memoized selectors, async thunk lifecycles, and custom middleware. |

---

## ✨ E-Commerce Features

- **Fake Store API Catalog & Category Browsing (`/shop`, `/products/:id`)**:
  - Fetches live products and categories from `https://fakestoreapi.com/products` and `/products/categories`.
  - Displays loading skeletons (`pending`), actionable API failure recovery with Retry (`rejected`), and empty-result messages.
  - Full **Product Details** view with quantity picker and related same-category recommendations.
- **Search, Sort & Filter**:
  - Real-time keyword search, category pills, minimum star rating filter, max price filter, and sorting (*Featured*, *Price Low–High*, *Price High–Low*, *Highest Rated*, *Title A–Z*).
- **Persistent Shopping Cart & Pricing Engine (`/cart`)**:
  - Add items, increment/decrement quantities, remove items, and apply promo codes (`SAVE10`, `MEGA20`, `FREESHIP`).
  - Automatic 5% loyalty bulk discount on orders `$200+`, free shipping over `$100` (or via `FREESHIP`), 10% sales tax, and currency switcher (`USD`, `INR`, `EUR`).
  - Persists automatically across browser refreshes via `persistenceMiddleware`.
- **Simulated Authentication & Protected Routes (`/login`, `ProtectedRoute`)**:
  - Async simulated login (`loginUserAsync`) with 1-click demo credentials:
    - **Prime Member**: `shopper@storeflow.dev` / `Shop@123`
    - **Administrator**: `admin@storeflow.dev` / `Admin@123`
  - Protects `/checkout`, `/order-confirmation/:orderId`, and `/orders` with redirect memory (`?redirect=...`).
- **Checkout Workflow, Order Confirmation & History (`/checkout`, `/order-confirmation/:orderId`, `/orders`)**:
  - Controlled shipping & payment workflow powered by `placeOrderAsync` (with an optional *Simulate async checkout failure* toggle to verify rejected thunk handling).
  - Generates itemized confirmation receipts and maintains a persistent **Order History** ledger.
- **Live Redux Middleware & Action Inspector**:
  - Click **Redux Log** in the top navbar anytime to inspect live dispatched actions, execution durations (`ms`), payloads, normalized entity count, and `pending` / `fulfilled` / `rejected` counts.

---

## 🗺️ Application Routes

| Path | View | Access | Description |
| :--- | :--- | :--- | :--- |
| `/` | Redirect | Public | Redirects to `/shop` |
| `/shop` | `Shop` | Public | Fake Store product grid with search, sort, category & price filters |
| `/products/:id` | `ProductDetails` | Public | Normalized entity detail view, quantity picker & related items |
| `/cart` | `Cart` | Public | Persistent cart with coupons, subtotal, discounts, tax & final price |
| `/login` | `Login` | Public | Async simulated authentication with demo credential autofill |
| `/checkout` | `Checkout` | Protected | Shipping, payment & async order placement workflow |
| `/order-confirmation/:orderId` | `OrderConfirmation` | Protected | Itemized order confirmation receipt |
| `/orders` | `Orders` | Protected | Persistent order history & lifetime spend stats |

---

## 📁 Project Structure

```
Assignment_12_Redux_Ecommerce/
├── src/
│   ├── api/
│   │   └── fakeStoreApi.js                      # Fake Store REST API client
│   ├── components/
│   │   ├── ErrorBoundary.jsx                    # Exception catcher
│   │   ├── Layout.jsx                           # App shell & initial API hydration
│   │   ├── Navbar.jsx                           # Sticky header, cart badge, Redux Log & Auth
│   │   ├── ProductCard.jsx                      # Product card with inline cart quantity stepper
│   │   ├── ProtectedRoute.jsx                   # Redux auth route guard
│   │   ├── ReduxInspectorModal.jsx              # Live custom middleware action telemetry modal
│   │   └── Sidebar.jsx                          # Category navigation & live cart/session pulse
│   ├── pages/
│   │   ├── Cart.jsx                             # Cart, coupons & memoized pricing summary
│   │   ├── Checkout.jsx                         # Protected checkout workflow (placeOrderAsync)
│   │   ├── Login.jsx                            # Async login with demo accounts
│   │   ├── NotFound.jsx                         # 404 fallback
│   │   ├── OrderConfirmation.jsx                # Protected order confirmation receipt
│   │   ├── Orders.jsx                           # Protected persistent order history
│   │   ├── ProductDetails.jsx                   # Single product view & related items
│   │   └── Shop.jsx                             # Catalog with search, sort & filters
│   ├── store/
│   │   ├── __tests__/
│   │   │   ├── asyncAndMiddleware.test.js       # Async thunks & custom middleware tests
│   │   │   ├── cartSlice.test.js                # Cart reducers & totals selector tests
│   │   │   └── productsSlice.test.js            # EntityAdapter & filter selector tests
│   │   ├── middleware/
│   │   │   ├── actionLoggerMiddleware.js        # Custom action logger & timing middleware
│   │   │   ├── actionTelemetry.js               # Telemetry stream for in-app Redux Inspector
│   │   │   └── persistenceMiddleware.js         # Custom localStorage persistence middleware
│   │   ├── selectors/
│   │   │   ├── cartSelectors.js                 # Memoized subtotal, discount, tax & total selectors
│   │   │   └── productSelectors.js              # Memoized search/filter/sort selectors
│   │   ├── slices/
│   │   │   ├── authSlice.js                     # Auth slice & loginUserAsync thunk
│   │   │   ├── cartSlice.js                     # Cart slice, coupons & cross-slice extraReducers
│   │   │   ├── ordersSlice.js                   # Orders slice & placeOrderAsync thunk
│   │   │   └── productsSlice.js                 # createEntityAdapter + Fake Store thunks
│   │   └── index.js                             # configureStore() & store factory
│   ├── utils/
│   │   └── currency.js                          # USD / INR / EUR formatters
│   ├── App.jsx                                  # Router & ProtectedRoute wiring
│   ├── index.css                                # Responsive dark design system
│   └── main.jsx                                 # Redux <Provider> entry point
├── index.html
├── package.json
└── vite.config.js
```
