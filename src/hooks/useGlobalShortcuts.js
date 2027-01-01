import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimer } from '../context/TimerContext';
import { resolveShortcutAction } from '../utils/shortcutUtils';

/**
 * Registers a single global keydown listener for Daymark's keyboard shortcuts.
 */
export function useGlobalShortcuts({
  isZenOpen,
  setIsZenOpen,
  isShortcutsOpen,
  setIsShortcutsOpen,
  isMobileSidebarOpen,
}) {
  const navigate = useNavigate();
  const { status, start, pause, resume } = useTimer();

  const stateRef = useRef({
    status,
    isZenOpen,
    isShortcutsOpen,
    isMobileSidebarOpen,
  });

  useEffect(() => {
    stateRef.current = {
      status,
      isZenOpen,
      isShortcutsOpen,
      isMobileSidebarOpen,
    };
  }, [status, isZenOpen, isShortcutsOpen, isMobileSidebarOpen]);

  useEffect(() => {
    function handleKeyDown(event) {
      const current = stateRef.current;
      // Check if any non-Zen, non-Shortcuts modal/drawer is currently open
      const openZenEl = document.getElementById('daymark-zen-overlay');
      const openShortcutsEl = document.getElementById('daymark-shortcuts-modal');
      const allDialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
      const hasOtherDialog = allDialogs.some(
        (el) => el !== openZenEl && el !== openShortcutsEl
      );

      const action = resolveShortcutAction(event, {
        hasBlockingDialog: hasOtherDialog || current.isMobileSidebarOpen,
        isZenOpen: current.isZenOpen,
        isShortcutsOpen: current.isShortcutsOpen,
      });

      if (!action) return;

      if (action === 'nav-dashboard') {
        if (current.isZenOpen) return;
        navigate('/');
        return;
      }
      if (action === 'nav-tasks') {
        if (current.isZenOpen) return;
        navigate('/tasks');
        return;
      }
      if (action === 'nav-timer') {
        if (current.isZenOpen) return;
        navigate('/timer');
        return;
      }
      if (action === 'toggle-zen') {
        setIsZenOpen((prev) => !prev);
        return;
      }
      if (action === 'toggle-timer') {
        event.preventDefault();
        if (current.status === 'running') {
          pause();
        } else if (current.status === 'paused') {
          resume();
        } else {
          start();
        }
        return;
      }
      if (action === 'close-shortcuts') {
        event.preventDefault();
        setIsShortcutsOpen(false);
        return;
      }
      if (action === 'close-zen') {
        event.preventDefault();
        setIsZenOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, start, pause, resume, setIsZenOpen, setIsShortcutsOpen]);
}
