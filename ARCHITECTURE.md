# FocusFlow — Architecture Specification

## 1. Architectural Principles
- **Beginner-Friendly & Flat**: Keep folder depth shallow (`src/components`, `src/pages`, `src/context`, `src/hooks`, `src/utils`).
- **Zero External State Libraries**: Use React's built-in `Context` + `useState` + `useEffect` + custom hooks.
- **Single Source of Truth**: All persistent data (`tasks`, `sessions`, `goals`, `settings`) is managed in a central `AppContext` backed by `localStorage`.
- **Persistent Timer Across Navigation**: The Pomodoro timer state lives in `TimerContext` (or `AppContext` / `TimerProvider` mounted above the router) so switching pages never interrupts an active countdown.
- **Defensive Persistence**: All `localStorage` reads/writes go through `src/utils/storage.js` with `try/catch` blocks, default fallbacks, and an error banner if storage is unavailable or quota is exceeded.

---

## 2. Proposed Folder Structure

```text
FocusFlow_Project/
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── PRD.md
├── FEATURE_SPECIFICATION.md
├── ARCHITECTURE.md
├── DEVELOPMENT_ROADMAP.md
└── src/
    ├── main.jsx                  # App entry point, BrowserRouter
    ├── App.jsx                   # Providers + Route definitions
    ├── index.css                 # Tailwind directives + base theme tokens
    ├── context/
    │   ├── AppContext.jsx        # Tasks, focus sessions, daily goals, settings, theme, reset
    │   └── TimerContext.jsx      # Pomodoro timer state, timestamp-based accuracy, session logging
    ├── hooks/
    │   └── useLocalStorage.js    # Reusable safe localStorage state hook (optional/used by AppContext)
    ├── utils/
    │   ├── storage.js            # Safe get/set/clear helpers + versioned storage keys & defaults
    │   ├── dateUtils.js          # Local YYYY-MM-DD formatting, last 7 days helper, duration formatting
    │   └── analyticsUtils.js     # Pure functions to compute KPIs, weekly chart data, priority stats
    ├── components/
    │   ├── layout/
    │   │   ├── Layout.jsx        # Responsive shell (Sidebar + mobile Header + main content area)
    │   │   ├── Sidebar.jsx       # Desktop sidebar & mobile slide-over drawer navigation
    │   │   └── PageHeader.jsx    # Consistent page title, subtitle, and optional primary action
    │   ├── ui/
    │   │   ├── Card.jsx          # Reusable SaaS card container
    │   │   ├── StatCard.jsx      # KPI metric card with icon, value, subtext
    │   │   ├── ProgressBar.jsx   # Clean accessible progress bar
    │   │   ├── Badge.jsx         # Priority & status badges
    │   │   ├── EmptyState.jsx    # Consistent empty state with icon, message, and CTA
    │   │   └── ConfirmModal.jsx  # Reusable confirmation dialog (delete task, reset data)
    │   └── tasks/
    │       ├── TaskFormModal.jsx # Create/Edit task modal with validation
    │       └── TaskItem.jsx      # Individual task row/card with toggle, edit, delete
    └── pages/
        ├── DashboardPage.jsx     # / (KPIs, goal progress, upcoming tasks, weekly mini-chart)
        ├── TasksPage.jsx         # /tasks (search, filters, task list, create/edit/delete)
        ├── TimerPage.jsx         # /timer (Pomodoro modes, controls, task link, completion banner)
        ├── GoalsPage.jsx         # /goals (target inputs + visual progress cards)
        ├── HistoryPage.jsx       # /history (summary strip + chronological session log)
        ├── AnalyticsPage.jsx     # /analytics (weekly chart, task stats, daily summary)
        └── SettingsPage.jsx      # /settings (timer durations, light/dark theme, reset data)
```

---

## 3. Data Models (`localStorage` Schema)

All keys are prefixed with `focusflow_v1_` to avoid collisions and allow safe future upgrades.

### 3.1 `focusflow_v1_tasks` (Array of Task Objects)
```json
[
  {
    "id": "t_1700000000000",
    "title": "Finalize project architecture",
    "description": "Review component boundaries and localStorage schema",
    "priority": "high",
    "dueDate": "2026-12-27",
    "completed": false,
    "completedAt": null,
    "createdAt": "2026-12-27T08:30:00.000Z"
  }
]
```

### 3.2 `focusflow_v1_sessions` (Array of Completed Focus Sessions)
```json
[
  {
    "id": "s_1700001500000",
    "label": "Finalize project architecture",
    "durationMinutes": 25,
    "date": "2026-12-27",
    "completedAt": "2026-12-27T09:00:00.000Z"
  }
]
```

### 3.3 `focusflow_v1_goals` (Object)
```json
{
  "dailyFocusMinutes": 120,
  "dailyCompletedTasks": 5
}
```

### 3.4 `focusflow_v1_settings` (Object)
```json
{
  "focusDuration": 25,
  "shortBreakDuration": 5,
  "longBreakDuration": 15,
  "theme": "light"
}
```

---

## 4. Data Flow & Key Technical Decisions

1. **Centralized `AppContext`**:
   - Hydrates `tasks`, `sessions`, `goals`, and `settings` from `localStorage` on mount.
   - Exposes clean action functions: `addTask`, `updateTask`, `deleteTask`, `toggleTask`, `addFocusSession`, `updateGoals`, `updateSettings`, `resetAllData`.
   - Syncs `settings.theme` to `<html class="dark">` via `useEffect`.
   - Surfaces a `storageError` state if `localStorage` throws (e.g., private mode quota) so the UI can show a dismissible error banner.

2. **Timestamp-Based `TimerContext`**:
   - Uses `AppContext` (`settings` for durations and `addFocusSession` on completion).
   - Stores `mode` (`'focus' | 'shortBreak' | 'longBreak'`), `status` (`'idle' | 'running' | 'paused'`), `secondsLeft`, `endTimeRef` (target epoch ms), and `completedPomodorosToday`.
   - When `status === 'running'`, an interval ticks every `250ms` and recalculates `Math.max(0, Math.ceil((endTime - Date.now()) / 1000))`. Also listens to `document.visibilitychange` so returning to the tab updates the display immediately with zero drift.

3. **Local Date Consistency (`dateUtils.js`)**:
   - All "today" and "last 7 days" calculations use the user's **local calendar date** (`YYYY-MM-DD`), not UTC `toISOString().slice(0, 10)`, preventing off-by-one-day bugs near midnight.

4. **Tailwind Class-Based Dark Mode**:
   - `darkMode: 'class'` in `tailwind.config.js` gives deterministic switching between Light and Dark themes.
