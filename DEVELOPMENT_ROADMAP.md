# FocusFlow — One-Day Development Roadmap

This roadmap sequences the build into **5 focused stages** designed to deliver a complete, stable, and polished MVP within a single day.

---

## Stage 1: Project Setup, Styling & App Shell (~1.5 hours)
**Goal**: Working Vite + React + Tailwind app with routing, theme support, and responsive SaaS layout.

1. Initialize Vite React (JavaScript) project and install dependencies:
   - `react-router-dom`, `lucide-react`, `recharts`
   - `tailwindcss`, `postcss`, `autoprefixer`
2. Configure `tailwind.config.js` (`darkMode: 'class'`) and `index.css` (clean Inter/system font stack, smooth scrollbars, subtle base colors for light/dark).
3. Build `src/utils/storage.js` and `src/utils/dateUtils.js`.
4. Build `src/context/AppContext.jsx` (initial state, `localStorage` persistence, theme toggling, reset data).
5. Build core UI primitives (`Card`, `StatCard`, `ProgressBar`, `Badge`, `EmptyState`, `ConfirmModal`) and Layout (`Layout`, `Sidebar` with desktop fixed + mobile drawer, `PageHeader`).
6. Wire up `BrowserRouter` and placeholder routes in `App.jsx`.

**Verification**: Navigating all 7 routes works on desktop and mobile; theme class toggles cleanly; no console errors.

---

## Stage 2: Task Management & Daily Goals (~2 hours)
**Goal**: Complete task CRUD, search/filtering, and configurable daily goals.

1. Build `TaskFormModal.jsx` (create/edit, title validation, priority, due date, description) and `TaskItem.jsx`.
2. Build `TasksPage.jsx` with real-time search, status filter (`All`/`Pending`/`Completed`), priority filter (`All`/`High`/`Medium`/`Low`), delete confirmation, and empty states.
3. Build `GoalsPage.jsx` with editable daily focus-time target and daily completed-task target, validation, and visual progress cards.

**Verification**: Creating, editing, completing, searching, filtering, and deleting tasks persist across page reloads. Updating goals immediately updates progress bars.

---

## Stage 3: Pomodoro Timer & Focus History (~2 hours)
**Goal**: Tab-accurate Pomodoro timer that logs completed sessions to Focus History.

1. Build `src/context/TimerContext.jsx` using `Date.now()` target-timestamp math + `visibilitychange` listener.
2. Build `TimerPage.jsx` with mode switcher (`Focus`, `Short Break`, `Long Break`), Start/Pause/Resume/Reset controls, optional pending-task selector, completion banner, and next-mode suggestion.
3. Build `HistoryPage.jsx` with summary metrics (total focus time, total sessions, today's focus time, average session length), date filter (`All`, `Today`, `7 Days`), and session log with empty state.

**Verification**: Switching browser tabs for 30+ seconds while timer runs keeps exact countdown accuracy; completing a focus session logs it to Focus History and updates today's focus total.

---

## Stage 4: Dashboard & Analytics (~1.5 hours)
**Goal**: Data-rich, uncluttered Dashboard and Analytics views powered by Recharts.

1. Build `src/utils/analyticsUtils.js` (pure helpers for today's KPIs, last-7-days series, completion rate, priority breakdown, best day).
2. Build `DashboardPage.jsx`:
   - 4 KPI `StatCard`s (Total, Completed, Pending, Today's Focus Time)
   - Daily Goal Progress card
   - Interactive Upcoming Tasks list (top 5 pending, sorted by due date & priority, inline check-off)
   - Weekly Productivity Overview `BarChart` with empty state
3. Build `AnalyticsPage.jsx`:
   - Weekly Focus-Time `BarChart` with custom tooltip
   - Task Completion Statistics (completion rate + priority breakdown)
   - Daily Productivity Summary card

**Verification**: Charts render responsively in both light and dark themes and handle 0-data states gracefully.

---

## Stage 5: Settings, Polish & End-to-End QA (~1 hour)
**Goal**: Complete Settings page and verify all constraints, edge cases, and responsiveness.

1. Build `SettingsPage.jsx`:
   - Timer duration preferences with validation
   - Light / Dark theme toggle
   - Reset Application Data button + `ConfirmModal`
2. Full QA pass:
   - Verify every button, link, modal, and filter works.
   - Test empty states, invalid form inputs, and `localStorage` persistence after refresh.
   - Test responsive layout at mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).
   - Run `npm run build` to confirm a clean production bundle with zero errors.
