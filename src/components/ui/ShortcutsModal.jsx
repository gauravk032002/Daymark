import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';
import { SHORTCUTS } from '../../utils/shortcutUtils';

export function ShortcutsModal({ isOpen, onClose }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      id="daymark-shortcuts-modal"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-dm-border bg-dm-card p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-dm-border pb-4">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-4 w-4 text-dm-accent-text" />
            <h2 id="shortcuts-modal-title" className="text-lg font-semibold text-dm-text">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
            aria-label="Close keyboard shortcuts"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="divide-y divide-dm-border">
          {SHORTCUTS.map((shortcut) => (
            <li
              key={shortcut.id}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <span className="text-sm text-dm-text">{shortcut.label}</span>
              <kbd className="inline-flex min-w-[2.25rem] items-center justify-center rounded border border-dm-border bg-dm-bg px-2 py-1 font-mono text-xs font-medium text-dm-muted">
                {shortcut.key}
              </kbd>
            </li>
          ))}
        </ul>

        <p className="mt-5 border-t border-dm-border pt-3.5 text-xs text-dm-muted">
          Shortcuts are paused automatically while typing in inputs or forms.
        </p>
      </div>
    </div>
  );
}
