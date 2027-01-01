import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  X,
  Clock,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TIMER_MODES, useTimer } from '../context/TimerContext';
import { useZenMode } from '../components/layout/Layout';
import { formatClock, formatDuration } from '../utils/dateUtils';
import { getSessionSummary } from '../utils/sessionUtils';
import { getTimerShortcutHint } from '../utils/shortcutUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge } from '../components/ui/Badge';

const STATUS_BADGE = {
  idle: { label: 'Ready', variant: 'neutral' },
  running: { label: 'Running', variant: 'success' },
  paused: { label: 'Paused', variant: 'medium' },
};

const RING_RADIUS = 122;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TimerPage() {
  const { tasks, sessions, settings } = useApp();
  const { openZenMode } = useZenMode();
  const {
    mode,
    status,
    secondsLeft,
    totalModeSeconds,
    sessionLabel,
    setSessionLabel,
    completionMessage,
    dismissCompletionMessage,
    start,
    pause,
    resume,
    reset,
    switchMode,
  } = useTimer();

  const pendingTasks = tasks.filter((t) => !t.completed);
  const summary = getSessionSummary(sessions);
  const elapsedSeconds = Math.max(0, totalModeSeconds - secondsLeft);
  const progressRatio = totalModeSeconds > 0 ? elapsedSeconds / totalModeSeconds : 0;
  const progressPct = Math.min(100, Math.round(progressRatio * 100));
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, progressRatio)));

  const statusInfo = STATUS_BADGE[status] || STATUS_BADGE.idle;
  const isDark = settings.theme === 'dark';

  function getModeMinutes(modeId) {
    if (modeId === 'shortBreak') return settings.shortBreakDuration;
    if (modeId === 'longBreak') return settings.longBreakDuration;
    return settings.focusDuration;
  }

  const currentModeMinutes = getModeMinutes(mode);
  const ringAccentStroke = isDark ? '#C3E88D' : '#5F8723';

  return (
    <div className="space-y-8">
      <PageHeader
        meta="Focus Environment"
        title="Pomodoro Timer"
        description="A calm, accurate workspace for deep work and intentional breaks."
        action={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={openZenMode}
              className="dm-btn-secondary w-full sm:w-auto"
            >
              <Maximize2 className="h-4 w-4" />
              <span>Zen Mode</span>
            </button>
            <Link to="/history" className="dm-btn-secondary w-full sm:w-auto">
              <Clock className="h-4 w-4" />
              <span>Focus History</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {/* Completion Banner */}
      {completionMessage ? (
        <div
          role="status"
          className="mx-auto flex max-w-2xl flex-col gap-3 rounded-lg border border-dm-accent/40 bg-dm-accent-soft px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-dm-accent-text sm:mt-0" />
            <p className="text-sm font-medium text-dm-text">{completionMessage.text}</p>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => switchMode(completionMessage.suggestedMode)}
              className="dm-btn-secondary text-xs"
            >
              <span>Prepare {TIMER_MODES[completionMessage.suggestedMode]?.label}</span>
            </button>
            <button
              type="button"
              onClick={dismissCompletionMessage}
              className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
              aria-label="Dismiss completion message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Distraction-Free Focus Studio */}
      <section aria-label="Pomodoro timer studio" className="mx-auto max-w-2xl">
        {/* Mode Selector */}
        <div className="flex justify-center">
          <div
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-lg border border-dm-border bg-dm-card p-1"
            role="group"
            aria-label="Timer modes"
          >
            {Object.values(TIMER_MODES).map((item) => {
              const isActive = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchMode(item.id)}
                  aria-pressed={isActive}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-dm-accent-soft text-dm-accent-text'
                      : 'text-dm-muted hover:bg-dm-hover/60 hover:text-dm-text'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="ml-1.5 text-xs opacity-75">{getModeMinutes(item.id)}m</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Circular Progress Ring + Countdown */}
        <div className="my-8 flex flex-col items-center justify-center sm:my-10">
          <div className="relative flex h-[264px] w-[264px] items-center justify-center sm:h-[296px] sm:w-[296px]">
            <svg
              viewBox="0 0 280 280"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              {/* Track */}
              <circle
                cx="140"
                cy="140"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--dm-border)"
                strokeWidth="4"
              />
              {/* Progress Arc */}
              <circle
                cx="140"
                cy="140"
                r={RING_RADIUS}
                fill="none"
                stroke={ringAccentStroke}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>

            {/* Center Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              <p
                className="mt-3 font-mono text-5xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-6xl"
                aria-live="off"
              >
                {formatClock(secondsLeft)}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-widest text-dm-muted">
                {TIMER_MODES[mode]?.label} · {progressPct}%
              </p>
            </div>
          </div>
        </div>

        {/* Optional Session Label */}
        {mode === 'focus' ? (
          <div className="mx-auto mb-7 max-w-md">
            <label
              htmlFor="timer-session-label"
              className="mb-1.5 block text-center text-xs font-medium uppercase tracking-wider text-dm-muted"
            >
              Session Intention (Optional)
            </label>
            <input
              id="timer-session-label"
              type="text"
              list="pending-tasks-list"
              value={sessionLabel}
              onChange={(e) => setSessionLabel(e.target.value)}
              disabled={status === 'running'}
              placeholder="What are you focusing on?"
              maxLength={100}
              className="w-full rounded-md border border-dm-border bg-dm-card px-4 py-2.5 text-center text-sm text-dm-text placeholder:text-dm-muted/70 transition-colors duration-150 focus:border-dm-accent-text focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
            {pendingTasks.length > 0 ? (
              <datalist id="pending-tasks-list">
                {pendingTasks.map((task) => (
                  <option key={task.id} value={task.title} />
                ))}
              </datalist>
            ) : null}
          </div>
        ) : null}

        {/* Primary & Secondary Timer Controls */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
          {status === 'idle' ? (
            <button
              type="button"
              onClick={start}
              className="dm-btn-primary w-full sm:w-auto sm:min-w-[160px]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start {TIMER_MODES[mode]?.label}</span>
            </button>
          ) : null}

          {status === 'running' ? (
            <button
              type="button"
              onClick={pause}
              className="dm-btn-primary w-full sm:w-auto sm:min-w-[160px]"
            >
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </button>
          ) : null}

          {status === 'paused' ? (
            <button
              type="button"
              onClick={resume}
              className="dm-btn-primary w-full sm:w-auto sm:min-w-[160px]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={reset}
            disabled={status === 'idle' && secondsLeft === totalModeSeconds}
            className="dm-btn-secondary w-full sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>

        <p className="mt-3 text-center text-xs font-medium text-dm-muted">
          {getTimerShortcutHint(status)}
        </p>

        {/* Supporting Session Information Strip */}
        <div className="mt-10 border-y border-dm-border py-5">
          <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-dm-border">
            <div className="px-3">
              <p className="text-[13px] font-medium text-dm-muted">Today&apos;s Focus</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-dm-accent-text">
                {formatDuration(summary.todayMinutes)}
              </p>
            </div>
            <div className="px-3">
              <p className="text-[13px] font-medium text-dm-muted">Completed Today</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-dm-text">
                {summary.todaySessions}{' '}
                <span className="text-sm font-normal text-dm-muted">
                  {summary.todaySessions === 1 ? 'session' : 'sessions'}
                </span>
              </p>
            </div>
            <div className="px-3">
              <p className="text-[13px] font-medium text-dm-muted">Session Length</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-dm-text">
                {currentModeMinutes}m
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
