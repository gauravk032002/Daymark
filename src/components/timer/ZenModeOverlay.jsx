import { useEffect, useRef } from 'react';
import { Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TIMER_MODES, useTimer } from '../../context/TimerContext';
import { formatClock } from '../../utils/dateUtils';
import { getTimerShortcutHint } from '../../utils/shortcutUtils';
import { Badge } from '../ui/Badge';
import { BrandMark } from '../ui/BrandMark';

const STATUS_BADGE = {
  idle: { label: 'Ready', variant: 'neutral' },
  running: { label: 'Running', variant: 'success' },
  paused: { label: 'Paused', variant: 'medium' },
};

const RING_RADIUS = 148;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ZenModeOverlay({ isOpen, onClose }) {
  const { settings } = useApp();
  const {
    mode,
    status,
    secondsLeft,
    totalModeSeconds,
    sessionLabel,
    start,
    pause,
    resume,
    reset,
    switchMode,
  } = useTimer();

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    dialogRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isDark = settings.theme === 'dark';
  const focusTitle = sessionLabel.trim() || 'Focus Session';
  const elapsedSeconds = Math.max(0, totalModeSeconds - secondsLeft);
  const progressRatio = totalModeSeconds > 0 ? elapsedSeconds / totalModeSeconds : 0;
  const progressPct = Math.min(100, Math.round(progressRatio * 100));
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, progressRatio)));

  const statusInfo = STATUS_BADGE[status] || STATUS_BADGE.idle;
  const timerHint = getTimerShortcutHint(status);
  const ringStroke = isDark ? '#C3E88D' : '#5F8723';

  return (
    <div
      id="daymark-zen-overlay"
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-dm-bg px-5 py-5 text-dm-text focus:outline-none sm:px-10 sm:py-7"
      role="dialog"
      aria-modal="true"
      aria-label="Mini Zen Mode"
    >
      {/* Subtle Ambient Background Layers */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(195, 232, 141, 0.08) 0%, rgba(195, 232, 141, 0.02) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(95, 135, 35, 0.08) 0%, rgba(195, 232, 141, 0.06) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(130, 170, 85, 0.05) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(226, 227, 220, 0.7) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Lightweight Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-6 w-6 shrink-0" />
          <div className="flex items-center gap-1.5 text-sm">
            <span className="font-semibold tracking-tight text-dm-text">Daymark</span>
            <span className="text-dm-muted">/</span>
            <span className="font-medium text-dm-muted">Zen</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-dm-border bg-dm-card/80 px-3.5 py-1.5 text-xs font-medium text-dm-text backdrop-blur-xs transition-colors duration-150 hover:border-[color:var(--dm-border-hover)] hover:bg-dm-hover sm:text-sm"
          aria-label="Exit Zen Mode"
        >
          <Minimize2 className="h-3.5 w-3.5 text-dm-muted" />
          <span>Exit</span>
          <kbd className="hidden rounded border border-dm-border bg-dm-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-dm-muted sm:inline-flex">
            Esc
          </kbd>
        </button>
      </header>

      {/* Main Distraction-Free Focus Area */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-2xl flex-col items-center py-6 text-center sm:py-8">
        {/* Mode Switcher */}
        <div
          className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-dm-border bg-dm-card/80 p-1 backdrop-blur-xs"
          role="group"
          aria-label="Zen mode timer modes"
        >
          {Object.values(TIMER_MODES).map((item) => {
            const isActive = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchMode(item.id)}
                aria-pressed={isActive}
                className={`min-h-[34px] rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                  isActive
                    ? 'bg-dm-accent-soft text-dm-accent-text'
                    : 'text-dm-muted hover:text-dm-text'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Circular Timer Ring & Countdown */}
        <div className="my-7 flex items-center justify-center sm:my-9">
          <div className="relative flex h-[288px] w-[288px] items-center justify-center sm:h-[352px] sm:w-[352px]">
            <svg
              viewBox="0 0 340 340"
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              {/* Subtle outer hairline */}
              <circle
                cx="170"
                cy="170"
                r="162"
                fill="none"
                stroke="var(--dm-border)"
                strokeWidth="1"
                strokeOpacity="0.55"
              />
              {/* Main Track */}
              <circle
                cx="170"
                cy="170"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--dm-border)"
                strokeWidth="4"
              />
              {/* Progress Arc */}
              <circle
                cx="170"
                cy="170"
                r={RING_RADIUS}
                fill="none"
                stroke={ringStroke}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
                style={
                  isDark && status === 'running'
                    ? { filter: 'drop-shadow(0 0 8px rgba(195, 232, 141, 0.28))' }
                    : undefined
                }
              />
            </svg>

            {/* Center Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-dm-muted">
                  {TIMER_MODES[mode]?.label}
                </span>
                <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              </div>

              <p
                className="mt-3 font-mono text-6xl font-semibold tabular-nums tracking-tight text-dm-text sm:text-7xl"
                aria-live="off"
              >
                {formatClock(secondsLeft)}
              </p>

              <p className="mt-3 text-xs font-medium tabular-nums text-dm-muted sm:text-[13px]">
                {progressPct}% elapsed · {formatClock(elapsedSeconds)} done
              </p>
            </div>
          </div>
        </div>

        {/* Current Focus Title */}
        <div className="max-w-lg px-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-dm-muted">
            {mode === 'focus' ? 'Current Focus' : 'Break Session'}
          </p>
          <h2 className="mt-1 break-words text-lg font-medium tracking-tight text-dm-text sm:text-xl">
            {focusTitle}
          </h2>
        </div>

        {/* Compact Controls */}
        <div className="mt-7 flex w-full max-w-xs flex-col items-center gap-2.5 sm:max-w-none sm:flex-row sm:justify-center sm:gap-3">
          {status === 'idle' ? (
            <button
              type="button"
              onClick={start}
              className="dm-btn-primary w-full rounded-full px-6 sm:w-auto sm:min-w-[152px]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start</span>
            </button>
          ) : null}

          {status === 'running' ? (
            <button
              type="button"
              onClick={pause}
              className="dm-btn-primary w-full rounded-full px-6 sm:w-auto sm:min-w-[152px]"
            >
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </button>
          ) : null}

          {status === 'paused' ? (
            <button
              type="button"
              onClick={resume}
              className="dm-btn-primary w-full rounded-full px-6 sm:w-auto sm:min-w-[152px]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={reset}
            disabled={status === 'idle' && secondsLeft === totalModeSeconds}
            className="dm-btn-secondary w-full rounded-full px-5 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>

        <p className="mt-3 text-xs font-medium text-dm-muted">{timerHint}</p>
      </main>

      {/* Subtle Footer Hint */}
      <footer className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-center text-xs text-dm-muted">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded border border-dm-border bg-dm-card/80 px-1.5 py-0.5 font-mono text-[11px] text-dm-muted">
            Esc
          </kbd>
          <span>Exit Zen Mode</span>
        </span>
      </footer>
    </div>
  );
}
