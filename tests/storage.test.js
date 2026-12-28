import test from 'node:test';
import assert from 'node:assert/strict';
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
} from '../src/utils/storage.js';

function createMockStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, val) {
      store.set(key, String(val));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

test('safeRead returns fallback when key is missing', () => {
  const mock = createMockStorage();
  const res = safeRead(STORAGE_KEYS.TASKS, [], isValidTaskArray, mock);
  assert.deepEqual(res.value, []);
  assert.equal(res.corrupted, false);
  assert.equal(res.error, null);
});

test('safeRead handles corrupted JSON without throwing', () => {
  const mock = createMockStorage({
    [STORAGE_KEYS.TASKS]: '{not valid json',
  });
  const res = safeRead(STORAGE_KEYS.TASKS, [], isValidTaskArray, mock);
  assert.deepEqual(res.value, []);
  assert.equal(res.corrupted, true);
  assert.ok(res.error.includes('Corrupted') || res.error.includes('Could not parse'));
});

test('safeRead handles valid JSON with invalid schema shape', () => {
  const mock = createMockStorage({
    [STORAGE_KEYS.GOALS]: JSON.stringify({ dailyFocusMinutes: -10, dailyCompletedTasks: 'bad' }),
  });
  const res = safeRead(STORAGE_KEYS.GOALS, DEFAULT_GOALS, isValidGoals, mock);
  assert.deepEqual(res.value, DEFAULT_GOALS);
  assert.equal(res.corrupted, true);
});

test('safeWrite and safeRead round-trip valid settings', () => {
  const mock = createMockStorage();
  const custom = { ...DEFAULT_SETTINGS, theme: 'dark', focusDuration: 30 };
  const writeRes = safeWrite(STORAGE_KEYS.SETTINGS, custom, mock);
  assert.equal(writeRes.ok, true);

  const readRes = safeRead(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, isValidSettings, mock);
  assert.deepEqual(readRes.value, custom);
  assert.equal(readRes.corrupted, false);
});

test('clearFocusFlowStorage removes all FocusFlow keys', () => {
  const mock = createMockStorage({
    [STORAGE_KEYS.TASKS]: '[]',
    [STORAGE_KEYS.SESSIONS]: '[]',
    [STORAGE_KEYS.GOALS]: JSON.stringify(DEFAULT_GOALS),
    [STORAGE_KEYS.SETTINGS]: JSON.stringify(DEFAULT_SETTINGS),
  });
  const res = clearFocusFlowStorage(mock);
  assert.equal(res.ok, true);
  assert.equal(mock.getItem(STORAGE_KEYS.TASKS), null);
  assert.equal(mock.getItem(STORAGE_KEYS.SETTINGS), null);
});

test('validators accept valid task and session arrays and reject malformed entries', () => {
  assert.equal(isValidTaskArray([{ id: 't1', title: 'Write tests' }]), true);
  assert.equal(isValidTaskArray([{ title: 'Missing id' }]), false);
  assert.equal(isValidTaskArray([{ id: 't1', title: 'Bad priority', priority: 'urgent' }]), false);
  assert.equal(
    isValidSessionArray([{ id: 's1', durationMinutes: 25, date: '2026-12-27' }]),
    true
  );
  assert.equal(isValidSessionArray([{ id: 's1', durationMinutes: '25', date: '2026-12-27' }]), false);
  assert.equal(isValidSessionArray([{ id: 's1', durationMinutes: -5, date: '2026-12-27' }]), false);
  assert.equal(isValidSessionArray([{ id: 's1', durationMinutes: 25, date: 'bad-date' }]), false);
  assert.equal(isValidGoals({ dailyFocusMinutes: 9999, dailyCompletedTasks: 5 }), false);
  assert.equal(
    isValidSettings({
      focusDuration: 999,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      theme: 'dark',
    }),
    false
  );
});
