export const STORAGE_KEYS = {
  TASKS: 'focusflow_v1_tasks',
  SESSIONS: 'focusflow_v1_sessions',
  GOALS: 'focusflow_v1_goals',
  SETTINGS: 'focusflow_v1_settings',
};

export const DEFAULT_GOALS = {
  dailyFocusMinutes: 120,
  dailyCompletedTasks: 5,
};

export const DEFAULT_SETTINGS = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  theme: 'dark',
};

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

/**
 * Safely reads and validates JSON from localStorage.
 * Never throws on corrupted JSON, missing storage, or unexpected shapes.
 */
export function safeRead(key, fallback, validator, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) {
    return { value: fallback, corrupted: false, error: null };
  }

  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return { value: fallback, corrupted: false, error: null };
    }

    const parsed = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return {
        value: fallback,
        corrupted: true,
        error: `Corrupted data detected for "${key}". Default values were restored.`,
      };
    }

    return { value: parsed, corrupted: false, error: null };
  } catch {
    return {
      value: fallback,
      corrupted: true,
      error: `Could not parse saved data for "${key}". Default values were restored.`,
    };
  }
}

export function safeWrite(key, value, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) {
    return { ok: false, error: 'LocalStorage is unavailable in this environment.' };
  }

  try {
    storage.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Unable to save changes to LocalStorage (storage may be full or restricted).',
    };
  }
}

export function clearFocusFlowStorage(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return { ok: false, error: 'LocalStorage is unavailable.' };

  try {
    Object.values(STORAGE_KEYS).forEach((key) => storage.removeItem(key));
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: 'Failed to clear LocalStorage.' };
  }
}

export function isValidTaskArray(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        typeof item.title === 'string' &&
        item.title.trim().length > 0 &&
        item.title.length <= 200 &&
        (item.priority === undefined || ['low', 'medium', 'high'].includes(item.priority)) &&
        (item.completed === undefined || typeof item.completed === 'boolean')
    )
  );
}

export function isValidSessionArray(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        Number.isFinite(item.durationMinutes) &&
        item.durationMinutes > 0 &&
        item.durationMinutes <= 1440 &&
        typeof item.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.date)
    )
  );
}

export function isValidGoals(data) {
  return (
    Boolean(data) &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Number.isInteger(data.dailyFocusMinutes) &&
    data.dailyFocusMinutes >= 10 &&
    data.dailyFocusMinutes <= 720 &&
    Number.isInteger(data.dailyCompletedTasks) &&
    data.dailyCompletedTasks >= 1 &&
    data.dailyCompletedTasks <= 50
  );
}

export function isValidSettings(data) {
  return (
    Boolean(data) &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Number.isInteger(data.focusDuration) &&
    data.focusDuration >= 1 &&
    data.focusDuration <= 120 &&
    Number.isInteger(data.shortBreakDuration) &&
    data.shortBreakDuration >= 1 &&
    data.shortBreakDuration <= 30 &&
    Number.isInteger(data.longBreakDuration) &&
    data.longBreakDuration >= 1 &&
    data.longBreakDuration <= 60 &&
    (data.theme === 'light' || data.theme === 'dark')
  );
}
