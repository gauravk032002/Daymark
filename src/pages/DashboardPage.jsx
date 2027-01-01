import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  ListTodo,
  Pause,
  Play,
  RotateCcw,
  Target,
  BarChart2,
  Maximize2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TIMER_MODES, useTimer } from '../context/TimerContext';
import { useZenMode } from '../components/layout/Layout';
import { formatClock, formatDisplayDate, formatDuration } from '../utils/dateUtils';
import { countTasksCompletedToday } from '../utils/taskUtils';
import { getSessionSummary } from '../utils/sessionUtils';
import { getDailyFocusSeries, getUpcomingTasks } from '../utils/analyticsUtils';
import { getTimerShortcutHint } from '../utils/shortcutUtils';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FocusBarChart } from '../components/analytics/FocusBarChart';

const TIMER_STATUS_LABEL = {
  idle: 'Ready',
  running: 'In Progress',
  paused: 'Paused',
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getDailyMessage({ pendingTasks, completedToday, todayMinutes }) {
  if (pendingTasks === 0 && completedToday === 0 && todayMinutes === 0) {
    return 'A quiet canvas. Add a priority or start a focus block to shape your day.';
  }
  if (pendingTasks === 0 && completedToday > 0) {
    return `You’ve cleared your queue with ${completedToday} ${completedToday === 1 ? 'task' : 'tasks'} completed today.`;
  }
  if (todayMinutes > 0) {
    return `${pendingTasks} ${pendingTasks === 1 ? 'task' : 'tasks'} remaining — ${formatDuration(todayMinutes)} of deep work logged today.`;
  }
  return `${pendingTasks} ${pendingTasks === 1 ? 'task' : 'tasks'} waiting. Pick one and begin a calm focus block.`;
}

export function DashboardPage() {
  const { tasks, sessions, goals, settings, toggleTask } = useApp();
  const { openZenMode } = useZenMode();
  const {
    mode,
    status,
    secondsLeft,
    totalModeSeconds,
    start,
    pause,
    resume,
    reset,
  } = useTimer();

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasksList = tasks.filter((t) => !t.completed);
  const pendingTasks = pendingTasksList.length;
  const highPriorityPending = pendingTasksList.filter((t) => t.priority === 'high').length;

  const completedToday = countTasksCompletedToday(tasks);
  const sessionSummary = getSessionSummary(sessions);
  const weeklySeries = getDailyFocusSeries(sessions, 7);
  const upcomingTasks = getUpcomingTasks(tasks, 5);
  const recentSessions = sessions.slice(0, 4);

  const elapsedSeconds = Math.max(0, totalModeSeconds - secondsLeft);
  const timerProgressPct =
    totalModeSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalModeSeconds) * 100)) : 0;

  const focusGoalPct =
    goals.dailyFocusMinutes > 0
      ? Math.min(100, Math.round((sessionSummary.todayMinutes / goals.dailyFocusMinutes) * 100))
      : 0;
  const taskGoalPct =
    goals.dailyCompletedTasks > 0
      ? Math.min(100, Math.round((completedToday / goals.dailyCompletedTasks) * 100))
      : 0;

  const dailyMessage = getDailyMessage({
    pendingTasks,
    completedToday,
    todayMinutes: sessionSummary.todayMinutes,
  });

  return (
    <div className="space-y-10">
      {/* A. Daily Welcome Section (Unboxed, editorial typography) */}
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-dm-accent-text">
            <span className="h-1.5 w-1.5 rounded-full bg-dm-accent" aria-hidden="true" />
            <span>{todayFormatted}</span>
          </div>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-dm-text sm:text-4xl">
            {getGreeting()}.
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-dm-muted sm:text-base">
            {dailyMessage}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link to="/tasks" className="dm-btn-secondary w-full sm:w-auto">
            <span>New Task</span>
          </Link>
        </div>
      </header>

      {/* C. Today's Productivity Overview (Refined hairline horizontal strip) */}
      <section
        aria-label="Today's productivity overview"
        className="border-y border-dm-border py-5 sm:py-6"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-dm-border">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-dm-muted">Completed Today</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-3xl">
              {completedToday}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">
              {completedTasks} of {totalTasks} total
            </p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Pending Tasks</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-3xl">
              {pendingTasks}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">
              {highPriorityPending} high priority
            </p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Today&apos;s Focus</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-dm-accent-text sm:text-3xl">
              {formatDuration(sessionSummary.todayMinutes)}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">
              {formatDuration(goals.dailyFocusMinutes)} daily target
            </p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Focus Sessions</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-3xl">
              {sessionSummary.todaySessions}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">
              {sessionSummary.totalSessions} all-time
            </p>
          </div>
        </div>
      </section>

      {/* B. Focus Area (Main Visual Highlight) + D. Today's Tasks */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Focus Area Spotlight */}
        <Card className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-7 lg:col-span-5">
          {/* Subtle top accent hairline */}
          <div
            className="absolute inset-x-0 top-0 h-0.5 bg-dm-accent/70"
            aria-hidden="true"
          />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-dm-muted">Focus Studio</p>
              <h2 className="mt-0.5 text-lg font-semibold text-dm-text sm:text-xl">
                {TIMER_MODES[mode]?.label}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openZenMode}
                className="flex h-8 w-8 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
                aria-label="Open Mini Zen Mode"
                title="Open Mini Zen Mode (Z)"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <Badge variant={status === 'running' ? 'success' : status === 'paused' ? 'medium' : 'neutral'}>
                {TIMER_STATUS_LABEL[status] || 'Ready'}
              </Badge>
            </div>
          </div>

          <div className="my-8 text-center">
            <p
              className="font-mono text-6xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-7xl"
              aria-live="off"
            >
              {formatClock(secondsLeft)}
            </p>
            <div className="mx-auto mt-6 max-w-xs space-y-2">
              <ProgressBar value={elapsedSeconds} max={totalModeSeconds} />
              <div className="flex items-center justify-between text-[13px] text-dm-muted">
                <span>{timerProgressPct}% elapsed</span>
                <span>
                  {settings.focusDuration}m · {settings.shortBreakDuration}m · {settings.longBreakDuration}m
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              {status === 'idle' ? (
                <button type="button" onClick={start} className="dm-btn-primary flex-1">
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start Focus</span>
                </button>
              ) : status === 'running' ? (
                <button type="button" onClick={pause} className="dm-btn-primary flex-1">
                  <Pause className="h-4 w-4" />
                  <span>Pause</span>
                </button>
              ) : (
                <button type="button" onClick={resume} className="dm-btn-primary flex-1">
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume</span>
                </button>
              )}

              <button
                type="button"
                onClick={reset}
                disabled={status === 'idle' && secondsLeft === totalModeSeconds}
                className="dm-btn-secondary sm:w-auto"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>

            <p className="text-center text-xs font-medium text-dm-muted">
              {getTimerShortcutHint(status)}
            </p>

            <div className="flex items-center justify-between border-t border-dm-border pt-3.5 text-sm">
              <span className="text-[13px] text-dm-muted">Switch modes &amp; label sessions</span>
              <Link
                to="/timer"
                className="inline-flex items-center gap-1.5 font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
              >
                <span>Full Timer</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Card>

        {/* Today's Tasks (Sunsama-inspired clean scannable list) */}
        <section aria-label="Today's tasks" className="flex flex-col lg:col-span-7">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-dm-text sm:text-xl">
                Today&apos;s Tasks
              </h2>
              <p className="mt-0.5 text-sm text-dm-muted">
                Pending priorities sorted by due date
              </p>
            </div>
            <Link
              to="/tasks"
              className="inline-flex shrink-0 items-center gap-1.5 rounded py-1 text-sm font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
            >
              <span>All Tasks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {upcomingTasks.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No pending tasks"
              description="Your queue is clear. Add a task to plan your next focus block."
              action={
                <Link to="/tasks" className="dm-btn-secondary">
                  <span>Create a Task</span>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-dm-border rounded-lg border border-dm-border bg-dm-card">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors duration-150 first:rounded-t-lg last:rounded-b-lg hover:bg-dm-hover/60 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={`Mark "${task.title}" complete`}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-dm-border bg-dm-bg transition-colors duration-150 hover:border-dm-accent-text"
                    >
                      <Check className="h-3 w-3 opacity-0 transition-opacity hover:opacity-70" />
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-dm-text">
                        {task.title}
                      </p>
                      {task.dueDate ? (
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[13px] text-dm-muted">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Due {formatDisplayDate(task.dueDate)}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <Badge variant={task.priority}>{task.priority}</Badge>
                </div>
              ))}
            </div>
          )}

          {/* E. Daily Goals (Compact, elegant progress meters below Tasks on right/bottom) */}
          <div className="mt-6 rounded-lg border border-dm-border bg-dm-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 shrink-0 text-dm-accent-text" />
                <h2 className="text-base font-semibold text-dm-text sm:text-lg">
                  Daily Goals
                </h2>
              </div>
              <Link
                to="/goals"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
              >
                <span>Adjust Goals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-dm-text">Focus Time</span>
                  <span className="text-xl font-semibold tabular-nums text-dm-accent-text">
                    {focusGoalPct}%
                  </span>
                </div>
                <ProgressBar value={sessionSummary.todayMinutes} max={goals.dailyFocusMinutes} />
                <p className="mt-1.5 text-[13px] tabular-nums text-dm-muted">
                  {formatDuration(sessionSummary.todayMinutes)} of {formatDuration(goals.dailyFocusMinutes)}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-dm-text">Tasks Completed</span>
                  <span className="text-xl font-semibold tabular-nums text-dm-accent-text">
                    {taskGoalPct}%
                  </span>
                </div>
                <ProgressBar value={completedToday} max={goals.dailyCompletedTasks} />
                <p className="mt-1.5 text-[13px] tabular-nums text-dm-muted">
                  {completedToday} of {goals.dailyCompletedTasks} tasks
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* F. Weekly Productivity + G. Recent Focus Sessions */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <BarChart2 className="h-4 w-4 shrink-0 text-dm-accent-text" />
              <div>
                <h2 className="text-lg font-semibold text-dm-text sm:text-xl">
                  Weekly Productivity
                </h2>
                <p className="text-sm text-dm-muted">Focus minutes across the last 7 days</p>
              </div>
            </div>
            <Link
              to="/analytics"
              className="inline-flex shrink-0 items-center gap-1.5 rounded py-1 text-sm font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
            >
              <span>Analytics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <FocusBarChart
            data={weeklySeries}
            heightClass="h-60"
            emptyTitle="No focus sessions in the last 7 days"
            emptyDescription="Complete a Pomodoro focus session to see your weekly chart."
          />
        </Card>

        <section aria-label="Recent focus sessions" className="flex flex-col lg:col-span-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-dm-text sm:text-xl">
                Recent Sessions
              </h2>
              <p className="mt-0.5 text-sm text-dm-muted">Latest completed focus blocks</p>
            </div>
            <Link
              to="/history"
              className="inline-flex shrink-0 items-center gap-1.5 rounded py-1 text-sm font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
            >
              <span>History</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentSessions.length === 0 ? (
            <EmptyState
              compact
              icon={Clock}
              title="No sessions recorded yet"
              description="Completed Pomodoro focus sessions will appear here."
              action={
                <Link to="/timer" className="dm-btn-secondary">
                  <span>Open Timer</span>
                </Link>
              }
            />
          ) : (
            <Card hoverable={false} className="flex-1 p-5 sm:p-6">
              <ol className="relative space-y-5 border-l border-dm-border pl-5">
                {recentSessions.map((session) => (
                  <li key={session.id} className="relative flex items-start justify-between gap-3">
                    <span
                      className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-dm-card bg-dm-accent"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-dm-text">
                        {session.label || 'Focus Session'}
                      </p>
                      <p className="mt-0.5 text-[13px] text-dm-muted">
                        {formatDisplayDate(session.date)}
                      </p>
                    </div>
                    <Badge variant="success">{formatDuration(session.durationMinutes)}</Badge>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
