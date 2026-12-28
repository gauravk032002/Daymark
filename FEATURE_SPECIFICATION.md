# FocusFlow — Feature Specification

This document specifies the exact behavior, edge cases, UI states, and data interactions for all 7 modules of **FocusFlow**.

---

## Global Navigation & Layout Behavior
- **Desktop (`>= 1024px`)**: Fixed left sidebar (`240px`–`256px` width) with app logo/name (**FocusFlow**), navigation links (`Dashboard`, `Tasks`, `Timer`, `Goals`, `History`, `Analytics`, `Settings`), and a compact theme quick-toggle or active timer indicator if a session is running.
- **Tablet & Mobile (`< 1024px`)**: Top header bar with hamburger menu button that opens a slide-over navigation drawer, plus page title. Closing the drawer happens on route change, backdrop click, or close button click.
- **Active Timer Persistence Across Routes**: Navigating between pages (e.g., from `Timer` to `Tasks`) does **not** reset or pause a running Pomodoro timer; timer state lives in shared App/Timer context.

---

## 1. Dashboard (`/`)
### Purpose
Provide an immediate, scannable overview of today's productivity and upcoming work.

### Components & Behavior
1. **Today's Summary KPI Cards (4 cards)**:
   - **Total Tasks**: Count of all tasks in the workspace.
   - **Completed Tasks**: Count of tasks marked complete (with percentage of total as subtle subtext).
   - **Pending Tasks**: Count of incomplete tasks (with count of High-priority pending tasks as subtext).
   - **Today's Focus Time**: Sum of completed focus session durations recorded on today's local date (formatted as e.g. `1h 25m` or `45m`).
2. **Daily Goal Progress Card**:
   - Displays progress toward **Daily Focus-Time Target** (e.g., `50 / 120 min`) and **Daily Completed-Task Target** (e.g., `3 / 5 tasks`) using clean progress bars and percentage labels.
   - Includes a quick link (`Adjust Goals`) to `/goals`.
3. **Upcoming Tasks Card**:
   - Lists up to 5 incomplete tasks sorted by due date ascending (overdue/today first, tasks without due dates last), then by priority (`High` > `Medium` > `Low`).
   - Users can check off a task directly from this list (updating all counts and goal progress immediately) or click `View All` to go to `/tasks`.
   - **Empty State**: If no pending tasks exist, display a clean empty state ("You're all caught up") with a `Create Task` link/button.
4. **Weekly Productivity Overview Chart**:
   - Compact Recharts bar chart showing focus minutes per day for the last 7 days (including today).
   - **Empty State**: If 0 focus minutes exist in the last 7 days, show a subtle empty-state message encouraging the user to start a focus session, with a `Start Timer` link to `/timer`.

---

## 2. Task Management (`/tasks`)
### Purpose
Full CRUD management, prioritization, search, and filtering for tasks.

### Data Fields per Task
- `id`: Unique string ID (e.g., `crypto.randomUUID()` with fallback).
- `title`: Required, trimmed string (1–120 chars).
- `description`: Optional string (up to 500 chars).
- `priority`: `'low' | 'medium' | 'high'` (default `'medium'`).
- `dueDate`: Optional `YYYY-MM-DD` string.
- `completed`: Boolean (default `false`).
- `completedAt`: ISO timestamp string or `null` (recorded when marked complete; used for daily goal & analytics tracking).
- `createdAt`: ISO timestamp string.

### Behavior
- **Create Task**: Clicking `New Task` opens a modal/drawer form. Submitting validates that `title` is non-empty (shows inline error if blank). Saves to state and `localStorage`.
- **Edit Task**: Clicking the edit icon on any task opens the same modal pre-filled with that task's data.
- **Delete Task**: Clicking delete prompts a lightweight confirmation (inline confirm or small confirm modal) to prevent accidental loss, then removes the task.
- **Toggle Complete**: Clicking the checkbox toggles `completed`. When marked complete, `completedAt` is set to the current ISO timestamp; when unchecked, `completedAt` is cleared to `null`.
- **Search & Filters**:
  - **Search input**: Case-insensitive real-time match against `title` and `description`.
  - **Status filter**: `All` | `Pending` | `Completed`.
  - **Priority filter**: `All` | `High` | `Medium` | `Low`.
  - **Clear Filters**: Shown when filters/search are active and yield no results.
- **Empty States**:
  - *No tasks created yet*: Prompt to create the first task.
  - *No tasks match current search/filter*: Message with `Clear Filters` button.

---

## 3. Pomodoro Timer (`/timer`)
### Purpose
Reliable focus and break timer that stays accurate across inactive browser tabs and logs completed focus sessions.

### Modes & Default Durations
- **Focus**: `25` minutes (configurable in Settings).
- **Short Break**: `5` minutes (configurable in Settings).
- **Long Break**: `15` minutes (configurable in Settings).

### Controls & Behavior
- **Mode Switcher**: Tabs/segmented control for `Focus`, `Short Break`, `Long Break`. Switching modes while idle updates the countdown; switching while running asks for confirmation or resets the active timer cleanly (explicitly resets current countdown).
- **Start / Pause / Resume / Reset**:
  - `Start`: Begins countdown.
  - `Pause`: Freezes remaining time.
  - `Resume`: Continues from remaining time.
  - `Reset`: Stops timer and restores the selected mode's configured duration.
- **Tab-Inactive Accuracy (Critical Requirement)**:
  - Browsers throttle `setInterval` in background tabs. Therefore, the timer **must not** rely on decrementing `secondsLeft - 1` per tick.
  - Instead, when started/resumed, store `endTime = Date.now() + remainingSeconds * 1000`.
  - On each tick (e.g., every 250ms) and on `visibilitychange` / `focus` events, compute `remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000))`.
- **Session Completion Tracking**:
  - When `remainingSeconds` reaches `0`:
    - Stop the timer.
    - If the completed mode was `Focus`, automatically save a completed session record to Focus History (`id`, `completedAt`, `date` as local `YYYY-MM-DD`, `durationMinutes`, optional `taskTitle` or session label if linked, or `'Focus Session'`).
    - Increment the in-session completed Pomodoro counter (e.g., `Completed today: X`).
    - Display a clear non-blocking completion banner/toast in the UI (e.g., "Focus session complete! Time for a short break.") and allow one-click transition to the next recommended mode (e.g., Short Break, or Long Break every 4th focus session).
- **Optional Session Note / Task Link**:
  - Allow the user to optionally pick an existing pending task (or leave blank) to label the focus session in Focus History.

---

## 4. Daily Goals (`/goals`)
### Purpose
Allow users to set daily targets and visualize today's progress.

### Behavior
- **Configurable Targets**:
  - **Daily Focus-Time Target**: Numeric input in minutes (e.g., default `120` min, min `10`, max `720`).
  - **Daily Completed-Task Target**: Numeric input in tasks (e.g., default `5` tasks, min `1`, max `50`).
  - Validation: Prevent non-positive or out-of-range values with clear inline error messages; save updates to `localStorage` with a brief "Saved" confirmation.
- **Visual Progress Display**:
  - Two dedicated progress cards showing:
    - Current today's value vs. target (e.g., `75 / 120 min`, `63%`).
    - Linear progress bar (clamped at 100% width visually, with "Goal Achieved" badge when `>= 100%`).
    - Remaining amount needed to hit today's goal.

---

## 5. Focus History (`/history`)
### Purpose
Provide a transparent log of completed focus sessions and useful historical summaries.

### Behavior
- **Summary Strip**:
  - **Total Focus Time** (all-time, formatted `Xh Ym`).
  - **Total Sessions** (all-time count).
  - **Today's Focus Time** (`Xh Ym`).
  - **Average Session Length** (minutes).
- **Session List**:
  - Sorted newest first.
  - Each row/card displays: Session label/title (e.g., linked task or `Focus Session`), local date, completion time, and duration (`25 min`).
  - Optional simple date filter (`All Time`, `Today`, `Last 7 Days`) to keep long histories manageable.
- **Empty State**:
  - When no sessions have been logged yet, display an informative empty state with a `Start a Focus Session` button linking to `/timer`.

---

## 6. Analytics (`/analytics`)
### Purpose
Visualize weekly focus trends, task completion statistics, and daily productivity.

### Behavior
- **Weekly Focus-Time Chart** (Recharts `BarChart` or `AreaChart`):
  - Displays the last 7 local days (`Mon`–`Sun` or rolling 7 days) with focus minutes on the Y-axis and custom styled tooltip showing exact minutes and session count.
- **Task Completion Statistics**:
  - Overall completion rate (`%`), total completed vs. pending.
  - Priority breakdown (counts or Recharts chart of `High`, `Medium`, `Low` tasks split by Completed vs. Pending).
- **Daily Productivity Summary**:
  - Today's focus minutes, tasks completed today, daily goal attainment status, and most productive day of the last 7 days.
- **Empty States**:
  - Charts and summary blocks gracefully handle 0-data states without broken axes or blank boxes.

---

## 7. Settings (`/settings`)
### Purpose
Configure timer preferences, appearance, and data management.

### Behavior
1. **Timer Duration Preferences**:
   - Numeric inputs for Focus (`1`–`120` min, default `25`), Short Break (`1`–`30` min, default `5`), and Long Break (`1`–`60` min, default `15`).
   - Saving updates `localStorage` and immediately updates idle timer durations (if the timer is currently idle on that mode).
   - Inline validation for invalid numbers.
2. **Theme Preference**:
   - Toggle between `Light` and `Dark` themes.
   - Applies Tailwind `dark` class on `document.documentElement` (`<html>`) and persists choice in `localStorage`.
3. **Reset Application Data**:
   - `Reset All Data` danger button.
   - Clicking opens a **Confirmation Modal** warning that all tasks, focus history, daily goals, and custom settings will be permanently erased.
   - Confirming clears all FocusFlow `localStorage` keys, restores default state, and displays a confirmation feedback banner.
