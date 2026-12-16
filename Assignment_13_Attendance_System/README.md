# Assignment 13 — Student Attendance Management System

A comprehensive **Student Attendance Management System (`AttendFlow Pro`)** powered by **Redux Toolkit (`@reduxjs/toolkit`)**, **React Redux**, **React 19**, **React Router v7**, and **Vite 6**, featuring multi-slice state architecture, duplicate-proof attendance marking (`P`, `A`, `PL`, `E`, `L`), configurable low-attendance threshold alerts (default `45%`), daily & monthly attendance reports, interactive SVG percentage charts, CSV exports, custom Redux middleware, and automated Vitest tests.

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Quick Start
```bash
# 1. Navigate to the project directory
cd Assignment_13_Attendance_System

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```

Open the printed localhost URL in your browser (typically **http://localhost:5181**).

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

## 🧠 Redux Toolkit Architecture

| Concept | Implementation |
| :--- | :--- |
| **`configureStore()`** | [`src/store/index.js`](./src/store/index.js) — Combines `students`, `subjects`, `attendance`, and `filters` slices with persisted `localStorage` preloading and custom middleware. |
| **Multiple `createSlice()` Modules** | [`studentsSlice.js`](./src/store/slices/studentsSlice.js), [`subjectsSlice.js`](./src/store/slices/subjectsSlice.js), [`attendanceSlice.js`](./src/store/slices/attendanceSlice.js), and [`filtersSlice.js`](./src/store/slices/filtersSlice.js). |
| **`createAsyncThunk()` & `extraReducers`** | `fetchStudentsAsync` (roster sync) and `saveClassAttendanceAsync` (saving class attendance sheets) handling `pending`, `fulfilled`, and `rejected` states — plus cross-slice `extraReducers` cleaning up attendance records when a student is deleted. |
| **Memoized Selectors (`createSelector`)** | [`studentSelectors.js`](./src/store/selectors/studentSelectors.js) & [`attendanceSelectors.js`](./src/store/selectors/attendanceSelectors.js) — Compute KPI totals, individual attendance percentages, below-threshold alerts, subject summaries, and daily/monthly reports. |
| **Custom Middleware** | [`actionMonitorMiddleware.js`](./src/store/middleware/actionMonitorMiddleware.js) (logs actions, measures execution time, drives the in-app **Redux Monitor Modal**) & [`persistenceMiddleware.js`](./src/store/middleware/persistenceMiddleware.js) (preserves students, subjects, and attendance records across browser refreshes). |
| **Automated Testing (Vitest)** | [`src/store/__tests__/`](./src/store/__tests__) — Tests student CRUD, duplicate prevention, async thunk lifecycles, attendance percentage math, threshold detection, and custom middleware. |

---

## ✨ Features

- **Student Roster Management (`/students`)**:
  - Add, edit, and delete student records storing **Student ID**, **Name**, **Department**, **Semester**, **Section**, and **Email** (with duplicate Student ID protection).
  - Real-time search by **Student ID** or **Name**, plus filters by **Department**, **Semester**, and **Section**.
  - Displays each student's live attendance percentage and below-threshold alert badge.
- **Duplicate-Proof Attendance Marking (`/mark-attendance`)**:
  - Select **Date**, **Subject**, **Semester**, and **Section** to display registered students for that class.
  - Mark each student as **Present (`P`)**, **Absent (`A`)**, **Internship Placed (`PL`)**, **Official Engagement (`E`)**, or **Late (`L`)** with optional remarks and bulk actions.
  - Composite key normalization (`date__subjectCode__studentId`) strictly prevents duplicate attendance entries for the same student, subject, and date while enabling seamless updates.
  - Saves centrally via `saveClassAttendanceAsync` with loading, success, and simulated failure states.
- **Executive KPIs & Configurable Low-Attendance Alert (`/dashboard`)**:
  - Displays **Total Students**, **Present (`P`)**, **Absent (`A`)**, and **Late (`L`)** metrics (plus `PL` and `E` totals).
  - Automatically identifies students whose attendance falls below a configurable threshold (default **45%**, adjustable live from 10% to 95% via sidebar slider or dashboard control).
- **Daily & Monthly Reports, Charts & CSV Export (`/reports`)**:
  - Generate **Daily** and **Monthly** attendance reports filterable by **Student**, **Subject**, **Semester**, and **Date Range**.
  - View summaries grouped **By Student**, **By Subject**, **By Date / Month**, and **Detailed Records** (with inline status update & delete).
  - Interactive charts displaying **Attendance % by Subject** (with live threshold benchmark line), **Daily / Monthly Attendance % Trend**, and **Status Distribution**.
  - 1-click **CSV Export** for Student Summary Reports, Daily/Monthly Period Reports, and Detailed Attendance Logs.

---

## 🗺️ Application Routes

| Path | View | Description |
| :--- | :--- | :--- |
| `/` | Redirect | Automatically redirects to `/dashboard` |
| `/dashboard` | `Dashboard` | KPI cards, configurable `<45%` threshold alert panel, and attendance charts |
| `/students` | `Students` | Add/Edit/Delete student roster with ID/name search & dept/sem/section filters |
| `/mark-attendance` | `MarkAttendance` | Class attendance sheet (`P`, `A`, `PL`, `E`, `L`) with duplicate prevention & async save |
| `/reports` | `Reports` | Daily & monthly reports, charts, student/subject/date tables, and CSV export |

---

## 📁 Project Structure

```
Assignment_13_Attendance_System/
├── src/
│   ├── api/
│   │   └── attendanceApi.js                       # Simulated async REST layer
│   ├── components/
│   │   ├── charts/
│   │   │   ├── AttendanceTrendLineChart.jsx       # Daily/Monthly attendance % line chart
│   │   │   ├── StatusDonutChart.jsx               # P/A/L/PL/E distribution donut chart
│   │   │   └── SubjectAttendanceBarChart.jsx      # Subject % bar chart with threshold line
│   │   ├── ErrorBoundary.jsx                      # Exception catcher
│   │   ├── Layout.jsx                             # App shell with Navbar & Sidebar
│   │   ├── Modal.jsx                              # Reusable accessible modal
│   │   ├── Navbar.jsx                             # Top bar with Redux Monitor trigger
│   │   ├── ReduxMonitorModal.jsx                  # Live custom middleware action monitor
│   │   ├── Sidebar.jsx                            # Responsive drawer & threshold slider
│   │   └── StatusPill.jsx                         # Color-coded P/A/L/PL/E pill badge
│   ├── data/
│   │   └── seedData.js                            # Academic roster, subjects & multi-day records
│   ├── pages/
│   │   ├── Dashboard.jsx                          # KPIs, threshold alert panel & charts
│   │   ├── MarkAttendance.jsx                     # Duplicate-safe class marking screen
│   │   ├── Reports.jsx                            # Daily/Monthly reports & CSV export
│   │   └── Students.jsx                           # Student CRUD & search/filter directory
│   ├── store/
│   │   ├── __tests__/
│   │   │   ├── attendanceSlice.test.js            # Attendance & duplicate-prevention tests
│   │   │   ├── selectorsAndMiddleware.test.js     # Percentage, threshold & middleware tests
│   │   │   └── studentsSlice.test.js              # Student CRUD & filter tests
│   │   ├── middleware/
│   │   │   ├── actionMonitor.js                   # Telemetry feed for Redux Monitor
│   │   │   ├── actionMonitorMiddleware.js         # Custom action logger & timing middleware
│   │   │   └── persistenceMiddleware.js           # Custom localStorage persistence middleware
│   │   ├── selectors/
│   │   │   ├── attendanceSelectors.js             # Memoized KPI, threshold & report selectors
│   │   │   └── studentSelectors.js                # Memoized search & class roster selectors
│   │   ├── slices/
│   │   │   ├── attendanceSlice.js                 # Normalized attendance & async save thunk
│   │   │   ├── filtersSlice.js                    # Directory, session & report filter state
│   │   │   ├── studentsSlice.js                   # Student CRUD & fetchStudentsAsync thunk
│   │   │   └── subjectsSlice.js                   # Subjects slice
│   │   └── index.js                               # configureStore() & store factory
│   ├── utils/
│   │   ├── attendanceConfig.js                    # P/A/L/PL/E metadata & composite key helper
│   │   └── csvExport.js                           # RFC 4180 CSV report exporters
│   ├── App.jsx                                    # Route definitions
│   ├── index.css                                  # Responsive dark design system
│   └── main.jsx                                   # Redux <Provider> entry point
├── index.html
├── package.json
└── vite.config.js
```
