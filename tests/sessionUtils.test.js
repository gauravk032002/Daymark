import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRemainingSeconds,
  getFocusMinutesToday,
  getSessionSummary,
  filterSessionsByRange,
} from '../src/utils/sessionUtils.js';

const SAMPLE_SESSIONS = [
  { id: 's1', label: 'Deep work', durationMinutes: 25, date: '2026-12-27', completedAt: '2026-12-27T09:00:00.000Z' },
  { id: 's2', label: 'Code review', durationMinutes: 25, date: '2026-12-27', completedAt: '2026-12-27T11:00:00.000Z' },
  { id: 's3', label: 'Planning', durationMinutes: 50, date: '2026-12-22', completedAt: '2026-12-22T15:00:00.000Z' },
  { id: 's4', label: 'Archive', durationMinutes: 25, date: '2026-12-10', completedAt: '2026-12-10T10:00:00.000Z' },
];

test('computeRemainingSeconds accurately reflects elapsed time even after long tab inactivity', () => {
  const startMs = 1_700_000_000_000;
  const endMs = startMs + 25 * 60 * 1000; // 25 minutes later
  // Simulate returning to tab after 10 minutes and 15 seconds
  const nowMs = startMs + (10 * 60 + 15) * 1000;
  assert.equal(computeRemainingSeconds(endMs, nowMs), 14 * 60 + 45);
  // Simulate returning after timer already expired
  assert.equal(computeRemainingSeconds(endMs, endMs + 5000), 0);
});

test('getFocusMinutesToday sums only sessions matching todayDateStr', () => {
  assert.equal(getFocusMinutesToday(SAMPLE_SESSIONS, '2026-12-27'), 50);
  assert.equal(getFocusMinutesToday(SAMPLE_SESSIONS, '2026-12-26'), 0);
});

test('getSessionSummary computes all-time, today, and average metrics', () => {
  const summary = getSessionSummary(SAMPLE_SESSIONS, '2026-12-27');
  assert.equal(summary.totalSessions, 4);
  assert.equal(summary.totalMinutes, 125);
  assert.equal(summary.todaySessions, 2);
  assert.equal(summary.todayMinutes, 50);
  assert.equal(summary.averageMinutes, 31);
});

test('filterSessionsByRange filters all, today, and last 7 days using local dates', () => {
  const ref = new Date(2026, 11, 27); // Dec 27, 2026
  assert.equal(filterSessionsByRange(SAMPLE_SESSIONS, 'all', ref).length, 4);
  assert.equal(filterSessionsByRange(SAMPLE_SESSIONS, 'today', ref).length, 2);
  // Dec 21..27 includes Dec 27 (2) and Dec 22 (1), excludes Dec 10
  assert.equal(filterSessionsByRange(SAMPLE_SESSIONS, '7days', ref).length, 3);
});
