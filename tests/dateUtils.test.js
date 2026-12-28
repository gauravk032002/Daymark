import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLocalDateString,
  getLastNDays,
  formatDuration,
  formatClock,
  formatDisplayDate,
} from '../src/utils/dateUtils.js';

test('getLocalDateString formats local calendar date as YYYY-MM-DD', () => {
  const d = new Date(2026, 11, 27, 23, 55, 0); // Dec 27, 2026 local
  assert.equal(getLocalDateString(d), '2026-12-27');
});

test('getLastNDays returns N days in chronological order ending on referenceDate', () => {
  const ref = new Date(2026, 11, 27); // Dec 27, 2026
  const days = getLastNDays(7, ref);
  assert.equal(days.length, 7);
  assert.equal(days[0].date, '2026-12-21');
  assert.equal(days[6].date, '2026-12-27');
});

test('formatDuration formats minutes cleanly', () => {
  assert.equal(formatDuration(0), '0m');
  assert.equal(formatDuration(45), '45m');
  assert.equal(formatDuration(60), '1h');
  assert.equal(formatDuration(125), '2h 5m');
});

test('formatClock formats seconds as MM:SS', () => {
  assert.equal(formatClock(1500), '25:00');
  assert.equal(formatClock(65), '01:05');
  assert.equal(formatClock(0), '00:00');
});

test('formatDisplayDate formats YYYY-MM-DD into readable date', () => {
  assert.equal(formatDisplayDate('2026-12-27'), 'Dec 27, 2026');
});
