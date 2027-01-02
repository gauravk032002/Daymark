import { createContext, useContext, useEffect, useState } from 'react';
import {
  STORAGE_KEYS,
  DEFAULT_GOALS,
  DEFAULT_SETTINGS,
  safeRead,
  safeWrite,
  clearFocusFlowStorage,
  isValidTaskArray,
  isValidSessionArray,
  isValidGoals,
  isValidSettings,
} from '../utils/storage';
import { getLocalDateString } from '../utils/dateUtils';
import { restoreTaskAtIndex } from '../utils/taskUtils';

const AppContext = createContext(null);

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }) {
  const [storageError, setStorageError] = useState(null);

  const [tasks, setTasks] = useState(() => {
    const res = safeRead(STORAGE_KEYS.TASKS, [], isValidTaskArray);
    if (res.error) setStorageError((prev) => prev || res.error);
    return res.value;
  });

  const [sessions, setSessions] = useState(() => {
    const res = safeRead(STORAGE_KEYS.SESSIONS, [], isValidSessionArray);
    if (res.error) setStorageError((prev) => prev || res.error);
    return res.value;
  });

  const [goals, setGoals] = useState(() => {
    const res = safeRead(STORAGE_KEYS.GOALS, DEFAULT_GOALS, isValidGoals);
    if (res.error) setStorageError((prev) => prev || res.error);
    return res.value;
  });

  const [settings, setSettings] = useState(() => {
    const res = safeRead(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, isValidSettings);
    if (res.error) setStorageError((prev) => prev || res.error);
    return res.value;
  });

  // Sync Tailwind dark mode class with settings.theme
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist slices to localStorage
  useEffect(() => {
    const res = safeWrite(STORAGE_KEYS.TASKS, tasks);
    if (!res.ok) setStorageError(res.error);
  }, [tasks]);

  useEffect(() => {
    const res = safeWrite(STORAGE_KEYS.SESSIONS, sessions);
    if (!res.ok) setStorageError(res.error);
  }, [sessions]);

  useEffect(() => {
    const res = safeWrite(STORAGE_KEYS.GOALS, goals);
    if (!res.ok) setStorageError(res.error);
  }, [goals]);

  useEffect(() => {
    const res = safeWrite(STORAGE_KEYS.SETTINGS, settings);
    if (!res.ok) setStorageError(res.error);
  }, [settings]);

  function addTask({ title, description = '', priority = 'medium', dueDate = '' }) {
    const newTask = {
      id: generateId('t'),
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate || '',
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }

  function updateTask(id, updates) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          ...updates,
          title: updates.title !== undefined ? updates.title.trim() : task.title,
          description:
            updates.description !== undefined ? updates.description.trim() : task.description,
        };
      })
    );
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function restoreTask(task, index) {
    setTasks((prev) => restoreTaskAtIndex(prev, task, index));
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
  }

  function addFocusSession({ label = 'Focus Session', durationMinutes }) {
    const now = new Date();
    const newSession = {
      id: generateId('s'),
      label: label.trim() || 'Focus Session',
      durationMinutes,
      date: getLocalDateString(now),
      completedAt: now.toISOString(),
    };
    setSessions((prev) => [newSession, ...prev]);
    return newSession;
  }

  function updateGoals(nextGoals) {
    setGoals((prev) => ({
      ...prev,
      ...nextGoals,
    }));
  }

  function updateSettings(nextSettings) {
    setSettings((prev) => ({
      ...prev,
      ...nextSettings,
    }));
  }

  function toggleTheme() {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }

  function resetAllData() {
    clearFocusFlowStorage();
    setTasks([]);
    setSessions([]);
    setGoals(DEFAULT_GOALS);
    setSettings(DEFAULT_SETTINGS);
    setStorageError(null);
  }

  function dismissStorageError() {
    setStorageError(null);
  }

  const value = {
    tasks,
    sessions,
    goals,
    settings,
    storageError,
    dismissStorageError,
    addTask,
    updateTask,
    deleteTask,
    restoreTask,
    toggleTask,
    addFocusSession,
    updateGoals,
    updateSettings,
    toggleTheme,
    resetAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside an AppProvider');
  }
  return ctx;
}
