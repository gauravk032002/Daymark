import { useState } from 'react';
import { Menu, AlertCircle, X, Sun, Moon } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useApp } from '../../context/AppContext';
import { BrandMark } from '../ui/BrandMark';

export function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { settings, toggleTheme, storageError, dismissStorageError } = useApp();
  const isDark = settings.theme === 'dark';

  return (
    <div className="min-h-screen overflow-x-hidden bg-dm-bg text-dm-text">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Mobile & Tablet Top Bar */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-dm-border bg-dm-sidebar/95 px-3 backdrop-blur-xs sm:px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text active:brightness-95"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <BrandMark className="h-6 w-6 shrink-0" />
            <span className="text-sm font-semibold tracking-tight text-dm-text">
              Daymark
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-dm-border bg-dm-card text-dm-muted transition-colors duration-150 hover:border-[color:var(--dm-border-hover)] hover:bg-dm-hover hover:text-dm-text active:brightness-95"
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Content */}
      <div className="min-w-0 lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
          {storageError ? (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="break-words">{storageError}</span>
              </div>
              <button
                type="button"
                onClick={dismissStorageError}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-150 hover:bg-amber-500/15"
                aria-label="Dismiss storage warning"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
