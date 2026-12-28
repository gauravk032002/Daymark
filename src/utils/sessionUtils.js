import { getLocalDateString } from './dateUtils.js';

/**
 * Computes remaining whole seconds from an absolute end timestamp.
 */
export function computeRemainingSeconds(endTimeMs, nowMs = Date.now()) {
  if (!endTimeMs || typeof endTimeMs !== 'number') return 0;
  return Math.max(0, Math.ceil((endTimeMs - nowMs) / 1000));
}

/**
 * Sums focus minutes recorded on the given local YYYY-MM-DD date.
 */
export function getFocusMinutesToday(sessions, todayDateStr = getLocalDateString()) {
  return sessions.reduce((total, session) => {
    if (session.date === todayDateStr) {
      return total + (Number(session.durationMinutes) || 0);
    }
    return total;
  }, 0);
}

/**
 * Computes summary metrics across all recorded focus sessions.
 */
export function getSessionSummary(sessions, todayDateStr = getLocalDateString()) {
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce(
    (sum, s) => sum + (Number(s.durationMinutes) || 0),
    0
  );
  const todaySessionsList = sessions.filter((s) => s.date === todayDateStr);
  const todaySessions = todaySessionsList.length;
  const todayMinutes = todaySessionsList.reduce(
    (sum, s) => sum + (Number(s.durationMinutes) || 0),
    0
  );
  const averageMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  return {
    totalMinutes,
    totalSessions,
    todayMinutes,
    todaySessions,
    averageMinutes,
  };
}

/**
 * Filters sessions by date range ('all' | 'today' | '7days') using local dates.
 */
export function filterSessionsByRange(
  sessions,
  range = 'all',
  referenceDate = new Date()
) {
  if (range === 'all') return sessions;

  const todayStr = getLocalDateString(referenceDate);
  if (range === 'today') {
    return sessions.filter((s) => s.date === todayStr);
  }

  if (range === '7days') {
    const cutoff = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - 6
    );
    const cutoffStr = getLocalDateString(cutoff);
    return sessions.filter((s) => s.date >= cutoffStr && s.date <= todayStr);
  }

  return sessions;
}
