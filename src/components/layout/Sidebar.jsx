import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  CheckSquare,
  Timer,
  Target,
  Clock,
  BarChart2,
  Settings,
  Sun,
  Moon,
  X,
  Keyboard,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SIDEBAR_SHORTCUTS_BY_ROUTE } from '../../utils/shortcutUtils';
import { BrandMark } from '../ui/BrandMark';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/timer', label: 'Pomodoro Timer', icon: Timer },
  { to: '/goals', label: 'Daily Goals', icon: Target },
  { to: '/history', label: 'Focus History', icon: Clock },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ isOpen, onClose, onOpenShortcuts }) {
  const { settings, toggleTheme } = useApp();
  const isDark = settings.theme === 'dark';

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const navContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-dm-sidebar px-4 py-6">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pb-7">
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-8 shrink-0" />
            <div className="min-w-0 leading-none">
              <span className="block text-base font-semibold tracking-tight text-dm-text">
                Daymark
              </span>
              <span className="mt-1 block text-xs text-dm-muted">
                Make time meaningful.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="hidden h-8 w-8 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text lg:inline-flex"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts"
          >
            <Keyboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-2.5 pb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-dm-muted">
            Workspace
          </p>
        </div>
        <nav className="space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const shortcutKey = SIDEBAR_SHORTCUTS_BY_ROUTE[item.to];
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex min-h-[42px] items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 active:brightness-95 lg:min-h-[40px] ${
                    isActive
                      ? 'bg-dm-accent-soft text-dm-accent-text'
                      : 'text-dm-muted hover:bg-dm-hover hover:text-dm-text'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive ? (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-dm-accent"
                        aria-hidden="true"
                      />
                    ) : null}
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
                        isActive ? 'text-dm-accent-text' : 'text-dm-muted group-hover:text-dm-text'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                    {shortcutKey ? (
                      <kbd
                        className={`ml-auto hidden rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium lg:inline-flex ${
                          isActive
                            ? 'border-dm-accent/30 bg-dm-bg/60 text-dm-accent-text'
                            : 'border-dm-border bg-dm-bg text-dm-muted'
                        }`}
                      >
                        {shortcutKey}
                      </kbd>
                    ) : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer / Theme Control */}
      <div className="mt-6 border-t border-dm-border pt-4">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex min-h-[42px] w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text active:brightness-95 lg:min-h-[40px]"
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <span className="flex items-center gap-3">
            {isDark ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
            <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
          </span>
          <span className="rounded border border-dm-border bg-dm-bg px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-dm-muted">
            {isDark ? 'Dark' : 'Light'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-dm-border">
        {navContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {isOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity duration-150"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-64 max-w-[85vw] border-r border-dm-border">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
