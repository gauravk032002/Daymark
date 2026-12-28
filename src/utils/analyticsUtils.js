import { getLastNDays } from './dateUtils.js';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

/**
 * Builds a chronological daily focus series for the last N local calendar days.
 */
export function getDailyFocusSeries(sessions, daysCount = 7, referenceDate = new Date()) {
  const days = getLastNDays(daysCount, referenceDate);
  const byDate = new Map();

  days.forEach((day) => {
    byDate.set(day.date, {
      date: day.date,
      dayLabel: daysCount <= 7 ? day.dayLabel : day.shortDate,
      shortDate: day.shortDate,
      minutes: 0,
      sessions: 0,
    });
  });

  sessions.forEach((session) => {
    const entry = byDate.get(session.date);
    if (entry) {
      entry.minutes += Number(session.durationMinutes) || 0;
      entry.sessions += 1;
    }
  });

  return Array.from(byDate.values());
}

/**
 * Computes overall task counts, completion rate, and breakdown by priority.
 */
export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const priorities = [
    { priority: 'high', label: 'High' },
    { priority: 'medium', label: 'Medium' },
    { priority: 'low', label: 'Low' },
  ];

  const byPriority = priorities.map(({ priority, label }) => {
    const matching = tasks.filter((t) => t.priority === priority);
    const doneCount = matching.filter((t) => t.completed).length;
    return {
      priority,
      label,
      total: matching.length,
      completed: doneCount,
      pending: matching.length - doneCount,
    };
  });

  return {
    total,
    completed,
    pending,
    completionRate,
    byPriority,
  };
}

/**
 * Computes productivity summary metrics within the given local day window.
 */
export function getProductivitySummary(
  sessions,
  daysCount = 7,
  referenceDate = new Date()
) {
  const series = getDailyFocusSeries(sessions, daysCount, referenceDate);

  let totalMinutes = 0;
  let totalSessions = 0;
  let bestDay = null;

  series.forEach((day) => {
    totalMinutes += day.minutes;
    totalSessions += day.sessions;
    if (day.minutes > 0 && (!bestDay || day.minutes > bestDay.minutes)) {
      bestDay = {
        date: day.date,
        shortDate: day.shortDate,
        minutes: day.minutes,
        sessions: day.sessions,
      };
    }
  });

  const averageMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  return {
    totalMinutes,
    totalSessions,
    averageMinutes,
    mostProductiveDay: bestDay,
  };
}

/**
 * Returns pending tasks sorted by due date ascending (undated last), then priority.
 */
export function getUpcomingTasks(tasks, limit = 5) {
  return tasks
    .filter((t) => !t.completed)
    .slice()
    .sort((a, b) => {
      const aHasDue = Boolean(a.dueDate);
      const bHasDue = Boolean(b.dueDate);
      if (aHasDue && bHasDue && a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (aHasDue !== bHasDue) {
        return aHasDue ? -1 : 1;
      }
      const aPri = PRIORITY_ORDER[a.priority] ?? 1;
      const bPri = PRIORITY_ORDER[b.priority] ?? 1;
      return aPri - bPri;
    })
    .slice(0, limit);
}
