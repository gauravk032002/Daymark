# FocusFlow — Product Requirements Document (PRD)

## 1. Overview
**FocusFlow** is a frontend-only personal productivity dashboard designed as a clean, professional SaaS-style web application. It enables users to manage daily tasks, set daily productivity targets, run an accurate Pomodoro timer, review completed focus sessions, and analyze their weekly productivity—all persisted locally in the browser without requiring accounts, servers, or external APIs.

This document defines the product requirements for a **one-day MVP**: complete, stable, responsive, and strictly scoped to the core features below.

---

## 2. Objectives
- Provide a unified, distraction-free workspace for daily execution and time management.
- Ensure 100% client-side reliability using `localStorage` with safe fallback handling.
- Deliver a polished SaaS-grade UI with responsive layouts across desktop, tablet, and mobile viewports.
- Keep the codebase beginner-friendly, modular, and free of unnecessary dependencies.

---

## 3. Target Users & Core Use Cases
- **Individual Knowledge Workers / Students / Developers** who want a lightweight, privacy-first productivity tool that works immediately in the browser.
- **Core Use Cases**:
  1. Checking today's workload, focus progress, and upcoming tasks at a glance.
  2. Creating, prioritizing, searching, filtering, and completing tasks.
  3. Running Pomodoro focus and break sessions that remain accurate even when switching browser tabs.
  4. Setting daily focus-time and task-completion goals and tracking progress visually.
  5. Reviewing past focus sessions and weekly productivity trends.
  6. Customizing timer durations, switching between light and dark themes, and resetting local data safely.

---

## 4. Technical Stack & Constraints

### 4.1 Approved Stack
| Layer | Technology |
| :--- | :--- |
| Framework | React (JavaScript only, no TypeScript) |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| Charts | Recharts |
| Persistence | Browser `localStorage` |

### 4.2 Hard Constraints
- **Frontend-Only**: Zero backend, no PHP/Python/Node server, no SQL database, no Firebase/Supabase, no authentication.
- **No Paid APIs**: All functionality runs locally in the browser.
- **Simple State Management**: Use React's built-in `useState`, `useEffect`, `useContext`, and custom hooks—no Redux, Zustand, or complex state libraries.
- **Minimal Dependencies**: Only install packages directly required by the approved stack.
- **Full Interactivity**: Every visible button, filter, modal, form, and control must work.
- **Resilient States**: Include clear empty states, error states (e.g., invalid form input, `localStorage` read/write failure), and smooth initial hydration/loading states where appropriate.
- **Responsive Design**: Fully usable on desktop, tablet, and mobile screens.

---

## 5. Functional Requirements Summary

| ID | Module | Core Requirements |
| :--- | :--- | :--- |
| FR-1 | **Dashboard** | Today's summary cards (total, completed, pending tasks, daily focus time), daily goal progress, upcoming tasks list, weekly productivity overview chart. |
| FR-2 | **Task Management** | Create, edit, delete tasks; fields for title, description, priority (`Low`, `Medium`, `High`), due date, completion status; search by text and filter by status/priority. |
| FR-3 | **Pomodoro Timer** | Modes for Focus (25 min default), Short Break (5 min default), Long Break (15 min default); Start, Pause, Resume, Reset; tab-inactive accurate timing; automatic/manual session completion tracking saved to Focus History. |
| FR-4 | **Daily Goals** | Configure daily focus-time target (minutes) and daily completed-task target (count); visual progress bars/indicators synced with today's actuals. |
| FR-5 | **Focus History** | Chronological list of completed focus sessions showing date, time, mode/label, and duration; summary metrics (total sessions, total focus time, today's total, average session length). |
| FR-6 | **Analytics** | Weekly focus-time bar/area chart, task completion statistics (completion rate, breakdown by priority/status), daily productivity summary. |
| FR-7 | **Settings** | Customize Pomodoro focus, short break, and long break durations; toggle Light/Dark theme; Reset application data with an explicit confirmation modal. |

---

## 6. Non-Functional Requirements & Design Direction
- **Visual Aesthetic**: Professional SaaS dashboard—clean sidebar navigation, modern sans-serif typography, consistent spacing scale, subtle borders (`1px`) and soft shadows, restrained color palette with clear semantic accents.
- **What to Avoid**: Generic boilerplate templates, heavy gradients, flashy/excessive animations, cluttered card grids, oversized decorative illustrations.
- **Accessibility & Usability**: Keyboard-accessible forms and dialogs, clear focus rings, sufficient contrast in both Light and Dark themes, and intuitive empty states with clear calls to action.
- **Data Integrity**: Schema-versioned `localStorage` keys with defensive JSON parsing so corrupted storage never crashes the app.

---

## 7. Out of Scope (MVP Boundaries)
To guarantee a stable one-day delivery, the following are explicitly excluded:
- User accounts, login, cloud sync, or multi-device backup.
- Team collaboration, shared workspaces, or comments.
- Calendar integrations, push notifications API / email reminders, or third-party webhooks.
- Subtasks, recurring tasks, drag-and-drop Kanban boards, or file attachments.
- Sound/audio synthesizers or ambient noise players (unless added later; excluded from MVP).
