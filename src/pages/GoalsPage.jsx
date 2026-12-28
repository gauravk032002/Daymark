import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckSquare,
  Clock,
  SlidersHorizontal,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../utils/dateUtils';
import { countTasksCompletedToday, validateGoalsInput } from '../utils/taskUtils';
import { getFocusMinutesToday } from '../utils/sessionUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const RING_RADIUS = 44;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function GoalRing({ percentage, strokeColor }) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const offset = RING_CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="52"
          cy="52"
          r={RING_RADIUS}
          fill="none"
          stroke="var(--dm-border)"
          strokeWidth="6"
        />
        <circle
          cx="52"
          cy="52"
          r={RING_RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      <span className="absolute text-xl font-semibold tabular-nums text-dm-text">
        {clamped}%
      </span>
    </div>
  );
}

export function GoalsPage() {
  const { tasks, sessions, goals, settings, updateGoals } = useApp();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [focusInput, setFocusInput] = useState(String(goals.dailyFocusMinutes));
  const [tasksInput, setTasksInput] = useState(String(goals.dailyCompletedTasks));
  const [errors, setErrors] = useState({});
  const [savedMessage, setSavedMessage] = useState(false);

  const isDark = settings.theme === 'dark';
  const ringStroke = isDark ? '#C3E88D' : '#5F8723';

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  useEffect(() => {
    setFocusInput(String(goals.dailyFocusMinutes));
    setTasksInput(String(goals.dailyCompletedTasks));
  }, [goals.dailyFocusMinutes, goals.dailyCompletedTasks]);

  useEffect(() => {
    if (!isEditOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') setIsEditOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditOpen]);

  const completedToday = countTasksCompletedToday(tasks);
  const focusMinutesToday = getFocusMinutesToday(sessions);

  const focusPct =
    goals.dailyFocusMinutes > 0
      ? Math.min(100, Math.round((focusMinutesToday / goals.dailyFocusMinutes) * 100))
      : 0;
  const taskPct =
    goals.dailyCompletedTasks > 0
      ? Math.min(100, Math.round((completedToday / goals.dailyCompletedTasks) * 100))
      : 0;

  const focusAchieved = focusMinutesToday >= goals.dailyFocusMinutes;
  const taskAchieved = completedToday >= goals.dailyCompletedTasks;
  const goalsAchievedCount = (focusAchieved ? 1 : 0) + (taskAchieved ? 1 : 0);

  const focusRemaining = Math.max(0, goals.dailyFocusMinutes - focusMinutesToday);
  const tasksRemaining = Math.max(0, goals.dailyCompletedTasks - completedToday);

  function handleOpenEdit() {
    setFocusInput(String(goals.dailyFocusMinutes));
    setTasksInput(String(goals.dailyCompletedTasks));
    setErrors({});
    setIsEditOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateGoalsInput({
      dailyFocusMinutes: focusInput,
      dailyCompletedTasks: tasksInput,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    updateGoals({
      dailyFocusMinutes: Number(focusInput),
      dailyCompletedTasks: Number(tasksInput),
    });
    setIsEditOpen(false);
    setSavedMessage(true);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        meta={todayFormatted}
        title="Daily Goals"
        description="Define what a meaningful day looks like and track your progress in real time."
        action={
          <button
            type="button"
            onClick={handleOpenEdit}
            className="dm-btn-primary w-full sm:w-auto"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Edit Targets</span>
          </button>
        }
      />

      {savedMessage ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-dm-accent/40 bg-dm-accent-soft px-4 py-3 text-sm font-medium text-dm-text"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-dm-accent-text" />
            Daily goal targets updated.
          </span>
          <button
            type="button"
            onClick={() => setSavedMessage(false)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-dm-muted hover:bg-dm-hover hover:text-dm-text"
            aria-label="Dismiss confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Daily Progress Summary Strip */}
      <section
        aria-label="Daily progress summary"
        className="border-y border-dm-border py-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-dm-border">
          <div className="min-w-0 sm:pr-6">
            <p className="text-[13px] font-medium text-dm-muted">Goals Completed</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {goalsAchievedCount}{' '}
              <span className="text-base font-normal text-dm-muted">of 2</span>
            </p>
          </div>
          <div className="min-w-0 sm:px-6">
            <p className="text-[13px] font-medium text-dm-muted">Focus Remaining</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {focusAchieved ? (
                <span className="text-dm-accent-text">Target met</span>
              ) : (
                formatDuration(focusRemaining)
              )}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Tasks Remaining</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {taskAchieved ? (
                <span className="text-dm-accent-text">Target met</span>
              ) : (
                `${tasksRemaining} ${tasksRemaining === 1 ? 'task' : 'tasks'}`
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Main Goal Progress Panels */}
      <section aria-label="Goal progress details" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Focus Time Goal */}
        <Card className="flex flex-col justify-between p-6 sm:p-7">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <GoalRing percentage={focusPct} strokeColor={ringStroke} />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-semibold text-dm-text">Focus Time</h2>
                {focusAchieved ? <Badge variant="success">Achieved</Badge> : null}
              </div>

              <p className="mt-2 text-2xl font-semibold tabular-nums text-dm-text">
                {formatDuration(focusMinutesToday)}{' '}
                <span className="text-sm font-normal text-dm-muted">
                  / {formatDuration(goals.dailyFocusMinutes)} target
                </span>
              </p>

              <p className="mt-2 text-sm text-dm-muted">
                {focusAchieved
                  ? 'You have reached today’s focus-time goal.'
                  : `${formatDuration(focusRemaining)} remaining to hit your target.`}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-dm-border pt-4 text-sm">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-dm-muted">
              <Clock className="h-3.5 w-3.5" />
              Synced with Pomodoro sessions
            </span>
            <Link
              to="/timer"
              className="inline-flex items-center gap-1.5 font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
            >
              <span>Open Timer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>

        {/* Completed Tasks Goal */}
        <Card className="flex flex-col justify-between p-6 sm:p-7">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <GoalRing percentage={taskPct} strokeColor={ringStroke} />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-semibold text-dm-text">Completed Tasks</h2>
                {taskAchieved ? <Badge variant="success">Achieved</Badge> : null}
              </div>

              <p className="mt-2 text-2xl font-semibold tabular-nums text-dm-text">
                {completedToday}{' '}
                <span className="text-sm font-normal text-dm-muted">
                  / {goals.dailyCompletedTasks}{' '}
                  {goals.dailyCompletedTasks === 1 ? 'task' : 'tasks'} target
                </span>
              </p>

              <p className="mt-2 text-sm text-dm-muted">
                {taskAchieved
                  ? 'You have reached today’s task completion goal.'
                  : `${tasksRemaining} more ${tasksRemaining === 1 ? 'task' : 'tasks'} to hit your target.`}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-dm-border pt-4 text-sm">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-dm-muted">
              <CheckSquare className="h-3.5 w-3.5" />
              Synced with My Tasks
            </span>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1.5 font-medium text-dm-accent-text transition-opacity duration-150 hover:opacity-80"
            >
              <span>Open Tasks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      </section>

      {/* Edit Targets Modal */}
      {isEditOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="goals-modal-title"
          onClick={() => setIsEditOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-dm-border bg-dm-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-dm-border pb-4">
              <div className="flex items-center gap-2.5">
                <Target className="h-4 w-4 text-dm-accent-text" />
                <h2 id="goals-modal-title" className="text-lg font-semibold text-dm-text">
                  Edit Daily Targets
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="goal-focus-minutes"
                  className="mb-1.5 block text-sm font-medium text-dm-text"
                >
                  Daily Focus-Time Target (minutes)
                </label>
                <input
                  id="goal-focus-minutes"
                  type="number"
                  min={10}
                  max={720}
                  step={5}
                  value={focusInput}
                  autoFocus
                  onChange={(e) => {
                    setFocusInput(e.target.value);
                    if (errors.dailyFocusMinutes) {
                      setErrors((prev) => ({ ...prev, dailyFocusMinutes: undefined }));
                    }
                  }}
                  className="w-full rounded-md border border-dm-border bg-dm-bg px-3.5 py-2.5 text-sm tabular-nums text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
                />
                <p className="mt-1 text-xs text-dm-muted">
                  Between 10 and 720 minutes (12 hours).
                </p>
                {errors.dailyFocusMinutes ? (
                  <p className="mt-1.5 text-xs text-rose-500" role="alert">
                    {errors.dailyFocusMinutes}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="goal-completed-tasks"
                  className="mb-1.5 block text-sm font-medium text-dm-text"
                >
                  Daily Completed-Task Target (tasks)
                </label>
                <input
                  id="goal-completed-tasks"
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={tasksInput}
                  onChange={(e) => {
                    setTasksInput(e.target.value);
                    if (errors.dailyCompletedTasks) {
                      setErrors((prev) => ({ ...prev, dailyCompletedTasks: undefined }));
                    }
                  }}
                  className="w-full rounded-md border border-dm-border bg-dm-bg px-3.5 py-2.5 text-sm tabular-nums text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
                />
                <p className="mt-1 text-xs text-dm-muted">Between 1 and 50 tasks per day.</p>
                {errors.dailyCompletedTasks ? (
                  <p className="mt-1.5 text-xs text-rose-500" role="alert">
                    {errors.dailyCompletedTasks}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-dm-border pt-4 sm:flex-row sm:justify-end sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="dm-btn-secondary w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button type="submit" className="dm-btn-primary w-full sm:w-auto">
                  Save Targets
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
