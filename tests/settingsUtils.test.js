import test from 'node:test';
import assert from 'node:assert/strict';
import { validateSettingsInput } from '../src/utils/settingsUtils.js';

test('validateSettingsInput accepts valid default and custom durations', () => {
  assert.deepEqual(
    validateSettingsInput({
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
    }),
    {}
  );

  assert.deepEqual(
    validateSettingsInput({
      focusDuration: '50',
      shortBreakDuration: '10',
      longBreakDuration: '20',
    }),
    {}
  );
});

test('validateSettingsInput rejects out-of-range or non-integer durations', () => {
  const res = validateSettingsInput({
    focusDuration: 0,
    shortBreakDuration: 45,
    longBreakDuration: 15.5,
  });

  assert.ok(res.focusDuration);
  assert.ok(res.shortBreakDuration);
  assert.ok(res.longBreakDuration);
});
