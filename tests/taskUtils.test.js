import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTasks,
  countTasksCompletedToday,
  validateTaskInput,
  validateGoalsInput,
} from '../src/utils/taskUtils.js';

const SAMPLE_TASKS = [
  {
    id: 't1',
    title: 'Design system review',
    description: 'Check dark mode contrast',
    priority: 'high',
    dueDate: '2026-12-27',
    completed: false,
    completedAt: null,
  },
  {
    id: 't2',
    title: 'Write unit tests',
    description: 'Cover task filters',
    priority: 'medium',
    dueDate: '2026-12-28',
    completed: true,
    completedAt: new Date(2026, 11, 27, 10, 30, 0).toISOString(),
  },
  {
    id: 't3',
    title: 'Clean up backlog',
    description: '',
    priority: 'low',
    dueDate: '',
    completed: true,
    completedAt: new Date(2026, 11, 26, 16, 0, 0).toISOString(),
  },
];

test('filterTasks searches by title case-insensitively', () => {
  const res = filterTasks(SAMPLE_TASKS, { search: 'UNIT' });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, 't2');
});

test('filterTasks filters by status and priority together', () => {
  const completedLow = filterTasks(SAMPLE_TASKS, { status: 'completed', priority: 'low' });
  assert.equal(completedLow.length, 1);
  assert.equal(completedLow[0].id, 't3');

  const pendingHigh = filterTasks(SAMPLE_TASKS, { status: 'pending', priority: 'high' });
  assert.equal(pendingHigh.length, 1);
  assert.equal(pendingHigh[0].id, 't1');
});

test('countTasksCompletedToday counts only tasks completed on todayDateStr', () => {
  const count = countTasksCompletedToday(SAMPLE_TASKS, '2026-12-27');
  assert.equal(count, 1);
});

test('validateTaskInput rejects blank title and accepts valid input', () => {
  const bad = validateTaskInput({ title: '   ', priority: 'medium' });
  assert.ok(bad.title);

  const good = validateTaskInput({
    title: 'Ship Stage 2',
    description: 'All tests passing',
    priority: 'high',
  });
  assert.deepEqual(good, {});
});

test('validateGoalsInput validates ranges and integer values', () => {
  const bad = validateGoalsInput({ dailyFocusMinutes: 5, dailyCompletedTasks: 0 });
  assert.ok(bad.dailyFocusMinutes);
  assert.ok(bad.dailyCompletedTasks);

  const good = validateGoalsInput({ dailyFocusMinutes: 120, dailyCompletedTasks: 5 });
  assert.deepEqual(good, {});
});
