import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHORTCUTS,
  SIDEBAR_SHORTCUTS_BY_ROUTE,
  isEditableElement,
  isInteractiveElement,
  resolveShortcutAction,
  getTimerShortcutHint,
} from '../src/utils/shortcutUtils.js';

function makeEvent(overrides = {}) {
  return {
    key: '',
    code: '',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    target: { tagName: 'DIV', isContentEditable: false },
    ...overrides,
  };
}

test('SHORTCUTS defines exactly the six approved shortcuts', () => {
  assert.equal(SHORTCUTS.length, 6);
  assert.deepEqual(SIDEBAR_SHORTCUTS_BY_ROUTE, {
    '/': 'D',
    '/tasks': 'T',
    '/timer': 'F',
  });
});

test('resolveShortcutAction maps D, T, F, Z, and Space when no blockers are active', () => {
  assert.equal(resolveShortcutAction(makeEvent({ key: 'd' })), 'nav-dashboard');
  assert.equal(resolveShortcutAction(makeEvent({ key: 'T' })), 'nav-tasks');
  assert.equal(resolveShortcutAction(makeEvent({ key: 'f' })), 'nav-timer');
  assert.equal(resolveShortcutAction(makeEvent({ key: 'z' })), 'toggle-zen');
  assert.equal(resolveShortcutAction(makeEvent({ key: ' ', code: 'Space' })), 'toggle-timer');
});

test('resolveShortcutAction ignores editable elements, modifiers, repeat, and IME composition', () => {
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'd', target: { tagName: 'INPUT' } })),
    null
  );
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 't', target: { tagName: 'TEXTAREA' } })),
    null
  );
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'z', target: { tagName: 'SELECT' } })),
    null
  );
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'f', target: { tagName: 'DIV', isContentEditable: true } })),
    null
  );
  assert.equal(resolveShortcutAction(makeEvent({ key: 'd', ctrlKey: true })), null);
  assert.equal(resolveShortcutAction(makeEvent({ key: 't', metaKey: true })), null);
  assert.equal(resolveShortcutAction(makeEvent({ key: 'z', altKey: true })), null);
  assert.equal(resolveShortcutAction(makeEvent({ key: 'z', repeat: true })), null);
  assert.equal(resolveShortcutAction(makeEvent({ key: 'd', isComposing: true })), null);
});

test('resolveShortcutAction ignores Space on interactive buttons and links', () => {
  assert.equal(
    resolveShortcutAction(
      makeEvent({ key: ' ', code: 'Space', target: { tagName: 'BUTTON' } })
    ),
    null
  );
  assert.equal(
    resolveShortcutAction(
      makeEvent({ key: ' ', code: 'Space', target: { tagName: 'A' } })
    ),
    null
  );
  assert.equal(isEditableElement({ tagName: 'INPUT' }), true);
  assert.equal(isInteractiveElement({ tagName: 'BUTTON' }), true);
});

test('resolveShortcutAction respects modal blocking and Escape topmost precedence', () => {
  // Blocking modal open prevents navigation/zen shortcuts
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'd' }), { hasBlockingDialog: true }),
    null
  );
  // Shortcuts dialog takes Escape priority over Zen Mode
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'Escape' }), {
      isShortcutsOpen: true,
      isZenOpen: true,
    }),
    'close-shortcuts'
  );
  // Blocking page dialog defers Escape to that dialog
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'Escape' }), {
      hasBlockingDialog: true,
      isZenOpen: true,
    }),
    null
  );
  // Zen Mode closes on Escape when topmost
  assert.equal(
    resolveShortcutAction(makeEvent({ key: 'Escape' }), {
      isZenOpen: true,
    }),
    'close-zen'
  );
});

test('getTimerShortcutHint reflects running vs idle/paused state', () => {
  assert.equal(getTimerShortcutHint('idle'), 'Space · Start');
  assert.equal(getTimerShortcutHint('paused'), 'Space · Start');
  assert.equal(getTimerShortcutHint('running'), 'Space · Pause');
});
