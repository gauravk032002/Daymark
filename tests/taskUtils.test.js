import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTasks,
  countTasksCompletedToday,
  validateTaskInput,
  validateGoalsInput,
  restoreTaskAtIndex,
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

test('restoreTaskAtIndex restores exact task at beginning, middle, and end without mutating original array', () => {
  const original = [SAMPLE_TASKS[0], SAMPLE_TASKS[2]];
  const middleTask = SAMPLE_TASKS[1];

  const atBeginning = restoreTaskAtIndex(original, middleTask, 0);
  assert.deepEqual(
    atBeginning.map((t) => t.id),
    ['t2', 't1', 't3']
  );
  assert.strictEqual(atBeginning[0], middleTask);

  const atMiddle = restoreTaskAtIndex(original, middleTask, 1);
  assert.deepEqual(
    atMiddle.map((t) => t.id),
    ['t1', 't2', 't3']
  );
  assert.strictEqual(atMiddle[1], middleTask);

  const atEnd = restoreTaskAtIndex(original, middleTask, 2);
  assert.deepEqual(
    atEnd.map((t) => t.id),
    ['t1', 't3', 't2']
  );

  // Original array remains unmodified
  assert.deepEqual(
    original.map((t) => t.id),
    ['t1', 't3']
  );
});

test('restoreTaskAtIndex clamps invalid indices, handles empty arrays, and prevents duplicate IDs', () => {
  const task = SAMPLE_TASKS[0];

  // Empty array
  const fromEmpty = restoreTaskAtIndex([], task, 3);
  assert.deepEqual(fromEmpty, [task]);

  // Negative and out-of-range indices
  const clampedStart = restoreTaskAtIndex([SAMPLE_TASKS[1]], task, -5);
  assert.deepEqual(
    clampedStart.map((t) => t.id),
    ['t1', 't2']
  );

  const clampedEnd = restoreTaskAtIndex([SAMPLE_TASKS[1]], task, 99);
  assert.deepEqual(
    clampedEnd.map((t) => t.id),
    ['t2', 't1']
  );

  const nonInteger = restoreTaskAtIndex([SAMPLE_TASKS[1]], task, NaN);
  assert.deepEqual(
    nonInteger.map((t) => t.id),
    ['t1', 't2']
  );

  // Duplicate ID prevention
  const duplicate = restoreTaskAtIndex(SAMPLE_TASKS, task, 0);
  assert.equal(duplicate.length, SAMPLE_TASKS.length);
  assert.deepEqual(
    duplicate.map((t) => t.id),
    ['t1', 't2', 't3']
  );
});
