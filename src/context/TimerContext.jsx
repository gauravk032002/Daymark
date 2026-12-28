import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useApp } from './AppContext';
import { computeRemainingSeconds } from '../utils/sessionUtils';

const TimerContext = createContext(null);

export const TIMER_MODES = {
  focus: { id: 'focus', label: 'Focus' },
  shortBreak: { id: 'shortBreak', label: 'Short Break' },
  longBreak: { id: 'longBreak', label: 'Long Break' },
};

function getModeDurationMinutes(mode, settings) {
  if (mode === 'shortBreak') return settings.shortBreakDuration;
  if (mode === 'longBreak') return settings.longBreakDuration;
  return settings.focusDuration;
}

export function TimerProvider({ children }) {
  const { settings, addFocusSession } = useApp();

  const [mode, setMode] = useState('focus');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused'
  const [secondsLeft, setSecondsLeft] = useState(() => settings.focusDuration * 60);
  const [sessionLabel, setSessionLabel] = useState('');
  const [completionMessage, setCompletionMessage] = useState(null);

  const endTimeRef = useRef(null);
  const completionHandledRef = useRef(false);

  // Keep latest values accessible inside interval/visibility listeners
  const modeRef = useRef(mode);
  const statusRef = useRef(status);
  const labelRef = useRef(sessionLabel);
  const settingsRef = useRef(settings);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    labelRef.current = sessionLabel;
  }, [sessionLabel]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Sync idle countdown if settings durations change
  useEffect(() => {
    if (status === 'idle') {
      setSecondsLeft(getModeDurationMinutes(mode, settings) * 60);
    }
  }, [mode, status, settings]);

  const handleTimerComplete = useCallback(() => {
    if (completionHandledRef.current) return;
    completionHandledRef.current = true;
    endTimeRef.current = null;

    const currentMode = modeRef.current;
    const durationMinutes = getModeDurationMinutes(currentMode, settingsRef.current);

    setStatus('idle');
    setSecondsLeft(durationMinutes * 60);

    if (currentMode === 'focus') {
      const label = labelRef.current.trim() || 'Focus Session';
      addFocusSession({ label, durationMinutes });
      setCompletionMessage({
        mode: 'focus',
        text: `Focus session complete — ${durationMinutes}m recorded to Focus History.`,
        suggestedMode: 'shortBreak',
      });
    } else if (currentMode === 'shortBreak') {
      setCompletionMessage({
        mode: 'shortBreak',
        text: 'Short break complete. Ready for your next focus session.',
        suggestedMode: 'focus',
      });
    } else {
      setCompletionMessage({
        mode: 'longBreak',
        text: 'Long break complete. Ready to start a fresh focus session.',
        suggestedMode: 'focus',
      });
    }
  }, [addFocusSession]);

  const syncRemainingTime = useCallback(() => {
    if (statusRef.current !== 'running' || !endTimeRef.current) return;
    const remaining = computeRemainingSeconds(endTimeRef.current, Date.now());
    setSecondsLeft(remaining);
    if (remaining <= 0) {
      handleTimerComplete();
    }
  }, [handleTimerComplete]);

  useEffect(() => {
    if (status !== 'running') return undefined;

    const intervalId = window.setInterval(syncRemainingTime, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncRemainingTime();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncRemainingTime);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncRemainingTime);
    };
  }, [status, syncRemainingTime]);

  function start() {
    const durationSeconds =
      status === 'idle' ? getModeDurationMinutes(mode, settings) * 60 : secondsLeft;
    if (durationSeconds <= 0) return;

    completionHandledRef.current = false;
    setCompletionMessage(null);
    endTimeRef.current = Date.now() + durationSeconds * 1000;
    setSecondsLeft(durationSeconds);
    setStatus('running');
  }

  function pause() {
    if (status !== 'running') return;
    const remaining = endTimeRef.current
      ? computeRemainingSeconds(endTimeRef.current, Date.now())
      : secondsLeft;
    endTimeRef.current = null;
    setSecondsLeft(remaining);
    setStatus('paused');
  }

  function resume() {
    if (status !== 'paused' || secondsLeft <= 0) return;
    completionHandledRef.current = false;
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setStatus('running');
  }

  function reset() {
    endTimeRef.current = null;
    completionHandledRef.current = false;
    setStatus('idle');
    setSecondsLeft(getModeDurationMinutes(mode, settings) * 60);
    setCompletionMessage(null);
  }

  function switchMode(nextMode) {
    if (!TIMER_MODES[nextMode]) return;
    endTimeRef.current = null;
    completionHandledRef.current = false;
    setMode(nextMode);
    setStatus('idle');
    setSecondsLeft(getModeDurationMinutes(nextMode, settings) * 60);
    setCompletionMessage(null);
  }

  function dismissCompletionMessage() {
    setCompletionMessage(null);
  }

  const totalModeSeconds = getModeDurationMinutes(mode, settings) * 60;

  const value = {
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
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) {
    throw new Error('useTimer must be used inside a TimerProvider');
  }
  return ctx;
}
