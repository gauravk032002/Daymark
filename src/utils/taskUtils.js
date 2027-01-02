import { getLocalDateString } from './dateUtils.js';

export const PRIORITY_OPTIONS = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

/**
 * Filters tasks by title search, completion status, and priority.
 */
export function filterTasks(tasks, { search = '', status = 'all', priority = 'all' } = {}) {
  const query = search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (query && !task.title.toLowerCase().includes(query)) {
      return false;
    }
    if (status === 'pending' && task.completed) {
      return false;
    }
    if (status === 'completed' && !task.completed) {
      return false;
    }
    if (priority !== 'all' && task.priority !== priority) {
      return false;
    }
    return true;
  });
}

/**
 * Counts how many tasks were completed on the given local YYYY-MM-DD date.
 */
export function countTasksCompletedToday(tasks, todayDateStr = getLocalDateString()) {
  return tasks.filter((task) => {
    if (!task.completed || !task.completedAt) return false;
    const completedDate = getLocalDateString(new Date(task.completedAt));
    return completedDate === todayDateStr;
  }).length;
}

/**
 * Validates task form inputs and returns an errors object (empty if valid).
 */
export function validateTaskInput({ title = '', description = '', priority = 'medium' }) {
  const errors = {};
  const trimmedTitle = title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title must be 120 characters or fewer.';
  }

  if (description && description.trim().length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!['low', 'medium', 'high'].includes(priority)) {
    errors.priority = 'Please select a valid priority.';
  }

  return errors;
}

/**
 * Validates daily goal inputs and returns an errors object (empty if valid).
 */
export function validateGoalsInput({ dailyFocusMinutes, dailyCompletedTasks }) {
  const errors = {};
  const focusNum = Number(dailyFocusMinutes);
  const tasksNum = Number(dailyCompletedTasks);

  if (!Number.isInteger(focusNum) || focusNum < 10 || focusNum > 720) {
    errors.dailyFocusMinutes = 'Focus target must be a whole number between 10 and 720 minutes.';
  }

  if (!Number.isInteger(tasksNum) || tasksNum < 1 || tasksNum > 50) {
    errors.dailyCompletedTasks = 'Task target must be a whole number between 1 and 50 tasks.';
  }

  return errors;
}

/**
 * Restores an exact task object at its original index without mutating the tasks array.
 * Clamps invalid indices and prevents duplicate insertion by task ID.
 */
export function restoreTaskAtIndex(tasks, task, index) {
  if (!Array.isArray(tasks)) return tasks;
  if (!task || typeof task !== 'object' || typeof task.id !== 'string') return tasks;
  if (tasks.some((item) => item.id === task.id)) return tasks;

  const numericIndex = Number.isInteger(index) ? index : 0;
  const safeIndex = Math.min(Math.max(0, numericIndex), tasks.length);

  return [...tasks.slice(0, safeIndex), task, ...tasks.slice(safeIndex)];
}
