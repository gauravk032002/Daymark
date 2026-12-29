# Daymark

> **Make time meaningful.**

Daymark is a modern, distraction-free personal productivity workspace designed with a **Linear + Sunsama** aesthetic. It brings together daily task management, a tab-accurate Pomodoro timer, daily goals, focus history, and productivity analytics in one cohesive interface.

> **100% Frontend-Only:** Daymark runs entirely in your browser using **React, Vite, and `localStorage`**. No backend server, database, paid API, or user authentication is required.

---

## Live Demo

Try Daymark live: **[https://daymark-five-wine.vercel.app/](https://daymark-five-wine.vercel.app/)**

---

## Key Features

- **Dashboard (`/`)**: Time-of-day greeting, daily productivity pulse strip, Focus Studio timer controls, scannable Today's Tasks checklist with inline completion, Daily Goals progress meters, Weekly Productivity bar chart, and Recent Sessions timeline.
- **My Tasks (`/tasks`)**: Create, edit, and delete tasks (with confirmation modal), set priority (`Low`, `Medium`, `High`) and due dates, mark tasks complete/incomplete, search by title, and filter by status and priority.
- **Pomodoro Timer (`/timer`)**: Focus (`25m`), Short Break (`5m`), and Long Break (`15m`) modes with an SVG circular progress ring, Start/Pause/Resume/Reset controls, optional session intention label, background-tab accuracy via `Date.now()` target timestamps, persistence across route navigation, and automatic focus-session logging (without auto-starting the next session).
- **Daily Goals (`/goals`)**: Configure daily focus-time and completed-task targets with circular progress rings, remaining-work summary, and input validation.
- **Focus History (`/history`)**: Summary metrics (`Total Focus Time`, `Total Sessions`, `Today's Focus`, `Average Session`), `All Time` / `Today` / `Last 7 Days` filters, and a grouped chronological daily timeline.
- **Productivity Analytics (`/analytics`)**: `Last 7 Days`, `Last 14 Days`, and `Last 30 Days` date ranges, theme-aware Recharts bar chart, task completion rate, priority breakdown, and most productive day summary.
- **Settings (`/settings`)**: Customize Pomodoro durations, switch between **Modern Dark** and **Warm Light** themes, and reset all local application data with explicit confirmation.

---

## Technology Stack

- **Framework**: [React](https://react.dev/) (JavaScript, no TypeScript)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Persistence**: Browser `localStorage` (with schema validation and corruption recovery)
- **Testing**: Node.js built-in test runner (`node --test`)

---

## Screenshots

### Dashboard (Modern Dark)
![Daymark Dashboard](./docs/screenshots/dashboard.png)

### My Tasks
![Daymark My Tasks](./docs/screenshots/tasks.png)

### Pomodoro Timer
![Daymark Pomodoro Timer](./docs/screenshots/timer.png)

### Productivity Analytics
![Daymark Productivity Analytics](./docs/screenshots/analytics.png)

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `>= 20` (tested on Node `v24.18.0`)
- **npm** `>= 10`

### Setup Steps

```bash
# 1. Clone the repository
git clone https://github.com/gauravk032002/Daymark.git
cd Daymark

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm test` | Run all unit tests via `node --test` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Project Folder Structure

```text
├── .gitignore
├── ARCHITECTURE.md
├── DEVELOPMENT_ROADMAP.md
├── FEATURE_SPECIFICATION.md
├── LICENSE
├── PRD.md
├── README.md
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
├── vite.config.js
├── docs/
│   └── screenshots/
│       ├── analytics.png
│       ├── dashboard.png
│       ├── tasks.png
│       └── timer.png
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── components/
│   │   ├── analytics/
│   │   │   └── FocusBarChart.jsx
│   │   ├── layout/
│   │   │   ├── Layout.jsx
│   │   │   ├── PageHeader.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── tasks/
│   │   │   ├── TaskFormModal.jsx
│   │   │   └── TaskItem.jsx
│   │   └── ui/
│   │       ├── Badge.jsx
│   │       ├── BrandMark.jsx
│   │       ├── Card.jsx
│   │       ├── ConfirmModal.jsx
│   │       ├── EmptyState.jsx
│   │       └── ProgressBar.jsx
│   ├── context/
│   │   ├── AppContext.jsx
│   │   └── TimerContext.jsx
│   ├── pages/
│   │   ├── AnalyticsPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── GoalsPage.jsx
│   │   ├── HistoryPage.jsx
│   │   ├── SettingsPage.jsx
│   │   ├── TasksPage.jsx
│   │   └── TimerPage.jsx
│   └── utils/
│       ├── analyticsUtils.js
│       ├── dateUtils.js
│       ├── sessionUtils.js
│       ├── settingsUtils.js
│       ├── storage.js
│       └── taskUtils.js
└── tests/
    ├── analyticsUtils.test.js
    ├── dateUtils.test.js
    ├── sessionUtils.test.js
    ├── settingsUtils.test.js
    ├── storage.test.js
    └── taskUtils.test.js
```

---

## Documentation

Planning and architecture documents are available in the repository root:

- [Product Requirements Document (PRD)](./PRD.md)
- [Feature Specification](./FEATURE_SPECIFICATION.md)
- [Architecture Specification](./ARCHITECTURE.md)
- [Development Roadmap](./DEVELOPMENT_ROADMAP.md)

---

## Known Limitations

- Application data is stored in browser `localStorage`.
- Saved data is specific to the current browser and device.
- Clearing browser site data will erase saved tasks, daily goals, focus history, and preferences.
- There is currently no user account system or cloud synchronization.
- Loading the `Inter` typeface from Google Fonts requires an internet connection; system sans-serif fonts serve as the fallback when offline.

---

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
