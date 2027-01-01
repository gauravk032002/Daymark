export const SHORTCUTS = [
  {
    id: 'nav-dashboard',
    key: 'D',
    matchKey: 'd',
    label: 'Go to Dashboard',
    category: 'Navigation',
    route: '/',
  },
  {
    id: 'nav-tasks',
    key: 'T',
    matchKey: 't',
    label: 'Go to Tasks',
    category: 'Navigation',
    route: '/tasks',
  },
  {
    id: 'nav-timer',
    key: 'F',
    matchKey: 'f',
    label: 'Go to Timer',
    category: 'Navigation',
    route: '/timer',
  },
  {
    id: 'toggle-zen',
    key: 'Z',
    matchKey: 'z',
    label: 'Toggle Mini Zen Mode',
    category: 'Focus',
  },
  {
    id: 'toggle-timer',
    key: 'Space',
    matchKey: ' ',
    label: 'Start / Pause Timer',
    category: 'Focus',
  },
  {
    id: 'close-overlay',
    key: 'Esc',
    matchKey: 'escape',
    label: 'Close overlay or exit Zen Mode',
    category: 'General',
  },
];

export const SIDEBAR_SHORTCUTS_BY_ROUTE = SHORTCUTS.reduce((acc, item) => {
  if (item.route) {
    acc[item.route] = item.key;
  }
  return acc;
}, {});

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function isEditableElement(target) {
  if (!target || typeof target !== 'object') return false;
  if (EDITABLE_TAGS.has(target.tagName)) return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')) {
    return true;
  }
  return false;
}

export function isInteractiveElement(target) {
  if (!target || typeof target !== 'object') return false;
  if (['BUTTON', 'A', 'SUMMARY'].includes(target.tagName)) return true;
  if (
    typeof target.closest === 'function' &&
    target.closest('button, a, [role="button"], [role="link"], [role="menuitem"], summary')
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves a keyboard event to a matching shortcut id, or null if it should be ignored.
 */
export function resolveShortcutAction(
  event,
  { hasBlockingDialog = false, isZenOpen = false, isShortcutsOpen = false } = {}
) {
  if (!event || event.defaultPrevented || event.repeat) return null;
  if (event.isComposing || event.keyCode === 229) return null;

  const rawKey = typeof event.key === 'string' ? event.key : '';
  const normalizedKey = rawKey === ' ' || event.code === 'Space' ? ' ' : rawKey.toLowerCase();

  // Escape is handled only for topmost overlay
  if (normalizedKey === 'escape') {
    if (isShortcutsOpen) return 'close-shortcuts';
    if (hasBlockingDialog) return null; // Let active page modal/drawer handle Escape
    if (isZenOpen) return 'close-zen';
    return null;
  }

  // Ignore modifier combinations (Ctrl+R, Cmd+T, Alt+D, etc.)
  if (event.ctrlKey || event.metaKey || event.altKey) return null;

  // Never fire shortcuts while typing in inputs/textareas/selects/contenteditable
  if (isEditableElement(event.target)) return null;

  // When a non-Zen modal or shortcuts dialog is open, block navigation/Zen shortcuts
  if (isShortcutsOpen || hasBlockingDialog) return null;

  if (normalizedKey === ' ') {
    // Do not hijack Space when user is activating a focused button or link
    if (isInteractiveElement(event.target)) return null;
    return 'toggle-timer';
  }

  const matched = SHORTCUTS.find(
    (item) => item.matchKey !== ' ' && item.matchKey !== 'escape' && item.matchKey === normalizedKey
  );
  return matched ? matched.id : null;
}

export function getTimerShortcutHint(status) {
  return status === 'running' ? 'Space · Pause' : 'Space · Start';
}
