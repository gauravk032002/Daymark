import { useEffect, useState } from 'react';
import { Check, Moon, Sun, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTimer } from '../context/TimerContext';
import { validateSettingsInput } from '../utils/settingsUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';

export function SettingsPage() {
  const { settings, updateSettings, resetAllData } = useApp();
  const { status, reset: resetTimer, setSessionLabel } = useTimer();

  const [focusInput, setFocusInput] = useState(String(settings.focusDuration));
  const [shortBreakInput, setShortBreakInput] = useState(String(settings.shortBreakDuration));
  const [longBreakInput, setLongBreakInput] = useState(String(settings.longBreakDuration));
  const [errors, setErrors] = useState({});
  const [savedBanner, setSavedBanner] = useState(false);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetBanner, setResetBanner] = useState(false);

  useEffect(() => {
    setFocusInput(String(settings.focusDuration));
    setShortBreakInput(String(settings.shortBreakDuration));
    setLongBreakInput(String(settings.longBreakDuration));
  }, [settings.focusDuration, settings.shortBreakDuration, settings.longBreakDuration]);

  function handleSaveTimerPreferences(e) {
    e.preventDefault();
    const validationErrors = validateSettingsInput({
      focusDuration: focusInput,
      shortBreakDuration: shortBreakInput,
      longBreakDuration: longBreakInput,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSavedBanner(false);
      return;
    }

    setErrors({});
    setResetBanner(false);
    updateSettings({
      focusDuration: Number(focusInput),
      shortBreakDuration: Number(shortBreakInput),
      longBreakDuration: Number(longBreakInput),
    });
    setSavedBanner(true);
  }

  function handleConfirmReset() {
    resetAllData();
    resetTimer();
    setSessionLabel('');
    setErrors({});
    setSavedBanner(false);
    setIsResetModalOpen(false);
    setResetBanner(true);
  }

  const isDark = settings.theme === 'dark';

  return (
    <div className="space-y-8">
      <PageHeader
        meta="Preferences"
        title="Settings"
        description="Customize your Pomodoro rhythm, theme appearance, and local browser data."
      />

      {resetBanner ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-dm-accent/40 bg-dm-accent-soft px-4 py-3 text-sm font-medium text-dm-text"
        >
          <Check className="h-4 w-4 shrink-0 text-dm-accent-text" />
          <span>All application data has been reset to defaults.</span>
        </div>
      ) : null}

      <div className="divide-y divide-dm-border">
        {/* 1. Timer Preferences */}
        <section aria-label="Timer Preferences" className="grid grid-cols-1 gap-6 pb-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-lg font-semibold text-dm-text">Timer Preferences</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-dm-muted">
              Set default session lengths in minutes. Active or paused timers are not interrupted when you save changes.
            </p>
          </div>

          <Card hoverable={false} className="p-5 sm:p-6 lg:col-span-8">
            <form onSubmit={handleSaveTimerPreferences} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="setting-focus-duration"
                    className="mb-1.5 block text-sm font-medium text-dm-text"
                  >
                    Focus Duration
                  </label>
                  <div className="relative">
                    <input
                      id="setting-focus-duration"
                      type="number"
                      min={1}
                      max={120}
                      step={1}
                      value={focusInput}
                      onChange={(e) => {
                        setFocusInput(e.target.value);
                        setSavedBanner(false);
                        if (errors.focusDuration) {
                          setErrors((prev) => ({ ...prev, focusDuration: undefined }));
                        }
                      }}
                      className="w-full rounded-md border border-dm-border bg-dm-bg py-2 pl-3.5 pr-12 text-sm tabular-nums text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-dm-muted">
                      min
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-dm-muted">1–120 min (default 25)</p>
                  {errors.focusDuration ? (
                    <p className="mt-1.5 text-xs text-rose-500" role="alert">
                      {errors.focusDuration}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="setting-short-break"
                    className="mb-1.5 block text-sm font-medium text-dm-text"
                  >
                    Short Break
                  </label>
                  <div className="relative">
                    <input
                      id="setting-short-break"
                      type="number"
                      min={1}
                      max={30}
                      step={1}
                      value={shortBreakInput}
                      onChange={(e) => {
                        setShortBreakInput(e.target.value);
                        setSavedBanner(false);
                        if (errors.shortBreakDuration) {
                          setErrors((prev) => ({ ...prev, shortBreakDuration: undefined }));
                        }
                      }}
                      className="w-full rounded-md border border-dm-border bg-dm-bg py-2 pl-3.5 pr-12 text-sm tabular-nums text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-dm-muted">
                      min
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-dm-muted">1–30 min (default 5)</p>
                  {errors.shortBreakDuration ? (
                    <p className="mt-1.5 text-xs text-rose-500" role="alert">
                      {errors.shortBreakDuration}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="setting-long-break"
                    className="mb-1.5 block text-sm font-medium text-dm-text"
                  >
                    Long Break
                  </label>
                  <div className="relative">
                    <input
                      id="setting-long-break"
                      type="number"
                      min={1}
                      max={60}
                      step={1}
                      value={longBreakInput}
                      onChange={(e) => {
                        setLongBreakInput(e.target.value);
                        setSavedBanner(false);
                        if (errors.longBreakDuration) {
                          setErrors((prev) => ({ ...prev, longBreakDuration: undefined }));
                        }
                      }}
                      className="w-full rounded-md border border-dm-border bg-dm-bg py-2 pl-3.5 pr-12 text-sm tabular-nums text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-dm-muted">
                      min
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-dm-muted">1–60 min (default 15)</p>
                  {errors.longBreakDuration ? (
                    <p className="mt-1.5 text-xs text-rose-500" role="alert">
                      {errors.longBreakDuration}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-dm-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" className="dm-btn-primary w-full sm:w-auto">
                  <span>Save Preferences</span>
                </button>

                {savedBanner ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-dm-accent-text"
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {status === 'idle'
                        ? 'Timer preferences saved'
                        : 'Preferences saved (applies to next session)'}
                    </span>
                  </span>
                ) : null}
              </div>
            </form>
          </Card>
        </section>

        {/* 2. Appearance */}
        <section aria-label="Appearance" className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-lg font-semibold text-dm-text">Appearance</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-dm-muted">
              Switch between Modern Dark and Warm Light themes across all pages and charts.
            </p>
          </div>

          <Card hoverable={false} className="p-5 sm:p-6 lg:col-span-8">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Theme selection">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                aria-pressed={isDark}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all duration-150 ${
                  isDark
                    ? 'border-dm-accent/60 bg-dm-accent-soft'
                    : 'border-dm-border bg-dm-bg hover:border-[color:var(--dm-border-hover)] hover:bg-dm-hover/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#262C27] bg-[#101210] text-[#C3E88D]">
                    <Moon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-dm-text">Modern Dark</p>
                    <p className="text-xs text-dm-muted">Deep charcoal surfaces</p>
                  </div>
                </div>
                {isDark ? (
                  <span className="text-xs font-semibold text-dm-accent-text">Active</span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                aria-pressed={!isDark}
                className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all duration-150 ${
                  !isDark
                    ? 'border-dm-accent/70 bg-dm-accent-soft'
                    : 'border-dm-border bg-dm-bg hover:border-[color:var(--dm-border-hover)] hover:bg-dm-hover/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E3DC] bg-[#F6F6F3] text-[#446119]">
                    <Sun className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-dm-text">Warm Light</p>
                    <p className="text-xs text-dm-muted">Soft off-white canvas</p>
                  </div>
                </div>
                {!isDark ? (
                  <span className="text-xs font-semibold text-dm-accent-text">Active</span>
                ) : null}
              </button>
            </div>
          </Card>
        </section>

        {/* 3. Data Management */}
        <section aria-label="Data Management" className="grid grid-cols-1 gap-6 pt-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-lg font-semibold text-dm-text">Data Management</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-dm-muted">
              All Daymark data is stored locally in your browser. Resetting restores the workspace to its initial state.
            </p>
          </div>

          <Card
            hoverable={false}
            className="border-rose-500/30 bg-rose-500/[0.03] p-5 sm:p-6 lg:col-span-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-dm-text">Reset Application Data</h3>
                <p className="mt-1 text-sm text-dm-muted">
                  Permanently clears all tasks, daily goals, focus history, and custom preferences from this browser.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsResetModalOpen(true)}
                className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-md border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-500 transition-colors duration-150 hover:bg-rose-600 hover:text-white active:translate-y-px sm:min-h-[38px] sm:w-auto"
              >
                <Trash2 className="h-4 w-4" />
                <span>Reset Data</span>
              </button>
            </div>
          </Card>
        </section>
      </div>

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Reset all application data?"
        message="This will permanently clear all your tasks, daily goals, focus history, and custom preferences from this browser. This action cannot be undone."
        confirmLabel="Reset Everything"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />
    </div>
  );
}
