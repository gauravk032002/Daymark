import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDailyFocusSeries,
  getTaskStats,
  getProductivitySummary,
  getUpcomingTasks,
} from '../src/utils/analyticsUtils.js';

const SAMPLE_SESSIONS = [
  { id: 's1', label: 'A', durationMinutes: 25, date: '2026-12-27' },
  { id: 's2', label: 'B', durationMinutes: 50, date: '2026-12-27' },
  { id: 's3', label: 'C', durationMinutes: 25, date: '2026-12-23' },
  { id: 's4', label: 'D', durationMinutes: 30, date: '2026-12-10' },
];

const SAMPLE_TASKS = [
  { id: 't1', title: 'Undated High', priority: 'high', dueDate: '', completed: false },
  { id: 't2', title: 'Due Later', priority: 'low', dueDate: '2026-12-30', completed: false },
  { id: 't3', title: 'Due Soon', priority: 'medium', dueDate: '2026-12-28', completed: false },
  { id: 't4', title: 'Done High', priority: 'high', dueDate: '2026-12-27', completed: true },
];

test('getDailyFocusSeries aggregates minutes and sessions across N local days', () => {
  const ref = new Date(2026, 11, 27);
  const series = getDailyFocusSeries(SAMPLE_SESSIONS, 7, ref);
  assert.equal(series.length, 7);
  assert.equal(series[0].date, '2026-12-21');
  assert.equal(series[6].date, '2026-12-27');
  assert.equal(series[6].minutes, 75);
  assert.equal(series[6].sessions, 2);

  const dec23 = series.find((d) => d.date === '2026-12-23');
  assert.equal(dec23.minutes, 25);
});

test('getTaskStats computes totals, completionRate, and priority breakdown', () => {
  const stats = getTaskStats(SAMPLE_TASKS);
  assert.equal(stats.total, 4);
  assert.equal(stats.completed, 1);
  assert.equal(stats.pending, 3);
  assert.equal(stats.completionRate, 25);

  const high = stats.byPriority.find((p) => p.priority === 'high');
  assert.equal(high.total, 2);
  assert.equal(high.completed, 1);
  assert.equal(high.pending, 1);
});

test('getProductivitySummary computes totals, average, and mostProductiveDay', () => {
  const ref = new Date(2026, 11, 27);
  const summary = getProductivitySummary(SAMPLE_SESSIONS, 7, ref);
  assert.equal(summary.totalMinutes, 100);
  assert.equal(summary.totalSessions, 3);
  assert.equal(summary.averageMinutes, 33);
  assert.equal(summary.mostProductiveDay.date, '2026-12-27');
  assert.equal(summary.mostProductiveDay.minutes, 75);

  const emptySummary = getProductivitySummary([], 7, ref);
  assert.equal(emptySummary.totalMinutes, 0);
  assert.equal(emptySummary.mostProductiveDay, null);
});

test('getUpcomingTasks sorts dated pending tasks first, then undated by priority', () => {
  const upcoming = getUpcomingTasks(SAMPLE_TASKS, 5);
  assert.deepEqual(
    upcoming.map((t) => t.id),
    ['t3', 't2', 't1']
  );
});
