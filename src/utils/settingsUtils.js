/**
 * Validates Pomodoro timer duration preferences (in minutes).
 * Returns an errors object (empty when all values are valid).
 */
export function validateSettingsInput({
  focusDuration,
  shortBreakDuration,
  longBreakDuration,
}) {
  const errors = {};
  const focus = Number(focusDuration);
  const shortBreak = Number(shortBreakDuration);
  const longBreak = Number(longBreakDuration);

  if (!Number.isInteger(focus) || focus < 1 || focus > 120) {
    errors.focusDuration = 'Focus duration must be a whole number between 1 and 120 minutes.';
  }

  if (!Number.isInteger(shortBreak) || shortBreak < 1 || shortBreak > 30) {
    errors.shortBreakDuration =
      'Short break must be a whole number between 1 and 30 minutes.';
  }

  if (!Number.isInteger(longBreak) || longBreak < 1 || longBreak > 60) {
    errors.longBreakDuration =
      'Long break must be a whole number between 1 and 60 minutes.';
  }

  return errors;
}
